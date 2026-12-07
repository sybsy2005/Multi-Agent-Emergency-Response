"""Build a source-owned graph. Text mentions are navigation, not inferred facts."""
import csv
import hashlib
import io
import json
from pathlib import Path
import re
import unicodedata
from zipfile import ZipFile,BadZipFile
from rag import professional as norms
from utils.knowledge_options import DEFAULTS

LIMIT=3*1024*1024
TERMS=("洪水","地震","台风","滑坡","火灾","危险化学品","现场指挥部","应急指挥机构","避难场所",
       "医疗救治","信息报告","疏散","人员安置","物资保障","预警","交通管制","通信保障","应急演练","风险评估")
META=("source_url","source_title","publisher","published_at","reviewed_at","applicability","content_kind","dataset_id")

def clean_name(s):
    if not isinstance(s,str) or not s.strip() or len(s)>200:raise ValueError("实体、文件或关系名称无效")
    return unicodedata.normalize("NFKC",s.strip())

def parse(name,raw,*,professional=True,profile=None,chunk_chars=DEFAULTS["chunk_chars"],chunk_mode=DEFAULTS["chunk_mode"]):
    name=clean_name(name)
    if any(c in name for c in ('/','\\','\0')) or len(raw)>LIMIT:raise ValueError("文件名无效或超过 3 MiB")
    suffix=Path(name).suffix.lower()
    if suffix not in {".txt",".md",".json",".csv",".pdf",".docx",".xlsx"}:raise ValueError("支持 TXT、MD、JSON、CSV、文本 PDF、DOCX 和 XLSX")
    if suffix in {".docx",".xlsx"}:
        try:
            with ZipFile(io.BytesIO(raw)) as z:
                main_xml="word/document.xml" if suffix==".docx" else "xl/workbook.xml"
                if main_xml not in z.namelist() or any(x.flag_bits & 1 for x in z.infolist()):
                    raise ValueError("文件并非有效的未加密 Office 文档")
                if len(z.infolist())>2000 or sum(x.file_size for x in z.infolist())>20*1024*1024:
                    raise ValueError("Office 文件展开后过大，请拆分再导入")
        except BadZipFile as exc:raise ValueError("Office 文件损坏或加密") from exc
    nodes={};edges=[];chunks=[];digest=hashlib.sha256(raw).hexdigest()
    unstructured=suffix not in {".json",".csv",".xlsx"}
    scoped=norms.profile(profile)
    def node(key,title,kind,aliases=()):
        if key not in nodes or nodes[key]["kind"]=="待补实体":
            nodes[key]=dict(key=key,title=title,kind=kind,aliases=list(aliases))
        return key
    def passage(owner,loc,content,meta=None):
        if not content.strip():raise ValueError("存在空的证据正文")
        first=None
        modern=professional and unstructured
        limit=chunk_chars if modern else 360
        parts=(norms.spans(content,limit) if modern and chunk_mode=="sentence" else
               ((i,content[i:i+limit]) for i in range(0,len(content),limit)))
        for start,quote in parts:
            key=f"{name}\0{digest}\0{len(chunks)}"
            if modern:key+=f"\0{norms.SCHEMA}\0{loc}\0{start}\0{quote}"
            cid=hashlib.sha256(key.encode()).hexdigest()[:32]
            chunks.append(dict(id=cid,owner=owner,locator=loc+(f" · 字符 {start+1}" if start else ""),
                               text=quote,meta=dict(meta or {})))
            first=first or cid
        if len(chunks)>10000:raise ValueError("单次导入超过 10000 个片段")
        return first
    def edge(src,rel,dst,cid):
        edges.append(dict(src=src,rel=rel,dst=dst,proof=cid))

    def bind_rules(chunk,rules):
        for rule in rules:
            if rule["quote"] not in chunk["text"]:continue
            chunk["meta"].setdefault("instructions",[]).append(rule)
            op=node("operation:"+rule["action"],rule["action"],"规范措施")
            pid=chunk["id"]
            edge(chunk["owner"],"规定措施",op,pid)
            if rule["subject"]:
                edge(op,"适用对象",node("subject:"+rule["subject"],rule["subject"],"条款对象"),pid)
            for field,kind,rel in (("role","责任岗位","负责"),("condition","适用条件","执行条件"),("report_to","接报岗位","回报对象")):
                value=rule[field]
                if not value:continue
                other=node(("condition:" if field=="condition" else "role:")+value,value,kind)
                if field=="role":edge(other,rel,op,pid)
                else:edge(op,rel,other,pid)

    if suffix in {".json",".csv",".xlsx"}:
        locations=[]
        if suffix==".xlsx":
            from openpyxl import load_workbook
            book=load_workbook(io.BytesIO(raw),read_only=True,data_only=True,keep_links=False)
            records=[]
            try:
                for sheet in book.worksheets:
                    if (sheet.max_column or 0)>64 or (sheet.max_row or 0)>5001:raise ValueError("工作表过大，请拆分实体表")
                    rows=sheet.iter_rows(values_only=True)
                    headers=[str(v or "").strip() for v in next(rows,())]
                    if not any(headers):continue
                    if not set(headers)&{"entity_name","name","title","名称","事件名称"}:
                        raise ValueError("每个非空工作表须含 entity_name 或名称列")
                    for rownum,row in enumerate(rows,2):
                        if any(v is not None for v in row):
                            records.append(dict(zip(headers,row)));locations.append(f"{sheet.title} · 第 {rownum} 行")
                            if len(records)>5000:raise ValueError("实体记录超过 5000 条")
            finally:book.close()
        else:
            text=raw.decode("utf-8-sig")
            records=json.loads(text) if suffix==".json" else list(csv.DictReader(io.StringIO(text)))
        if isinstance(records,dict):records=records.get("entities",[records])
        if not isinstance(records,list) or not 0<len(records)<=5000:raise ValueError("需要 1 至 5000 条实体记录")
        aliases={};declared=set();pending=[]
        for i,r in enumerate(records,1):
            if not isinstance(r,dict):raise ValueError("实体记录必须为对象")
            n=clean_name(r.get("entity_name") or r.get("name") or r.get("title") or r.get("事件名称") or r.get("名称"))
            if n in declared:raise ValueError("同一来源内实体名重复："+n)
            declared.add(n);key="entity:"+n
            alt=r.get("aliases") or []
            if isinstance(alt,str):alt=[v.strip() for v in alt.split("|") if v.strip()]
            if not isinstance(alt,list):raise ValueError("别名应为数组或以 | 分隔")
            alt=[clean_name(v) for v in alt]
            for a in [n,*alt]:
                if a in aliases and aliases[a]!=key:raise ValueError("同一资料内别名有歧义："+a)
                aliases[a]=key
            node(key,n,clean_name(r.get("entity_type") or r.get("type") or "知识实体"),alt)
            content=r.get("content") or r.get("text") or r.get("description") or r.get("描述") or r.get("正文") or n
            if not isinstance(content,str):raise ValueError("实体正文须为文本")
            metadata={k:str(r[k]) for k in META if r.get(k)}
            if professional and scoped:metadata.update(scoped,source_profile=scoped)
            begin=len(chunks)
            cid=passage(key,(locations[i-1] if locations else f"记录 {i}")+f" · {n}",content,metadata)
            rels=r.get("relationships") or []
            if isinstance(rels,str):rels=json.loads(rels)
            if not isinstance(rels,list):raise ValueError("relationships 应为数组")
            relation,target=r.get("relation_type") or r.get("关系类型"),r.get("target") or r.get("目标实体")
            if relation or target: rels=[*rels,{"type":relation,"target":target}]
            if professional and not rels and not metadata.get("content_kind"):
                rules=norms.instructions(content)
                for chunk in chunks[begin:]:
                    chunk["meta"].update(dict(professional_schema=norms.SCHEMA,source_profile=scoped,section_path=n,
                                              content_kind="专业资料"))
                    bind_rules(chunk,rules)
            for rel in rels:
                if not isinstance(rel,dict):raise ValueError("关系应为含 type、target 的对象")
                pending.append((key,clean_name(rel.get("type")),clean_name(rel.get("target")),cid))
        for src,rel,t,cid in pending:
            dst=aliases.get(t,"entity:"+t);node(dst,t,"待补实体");edge(src,rel,dst,cid)
    else:
        doc=node("doc:"+name,name,"文档")
        if suffix==".pdf":
            from pypdf import PdfReader
            reader=PdfReader(io.BytesIO(raw))
            if reader.is_encrypted or len(reader.pages)>200:raise ValueError("请使用未加密、200 页以内的文本 PDF")
            pages=((f"第 {i} 页 · ",p.extract_text() or "") for i,p in enumerate(reader.pages,1))
        elif suffix==".docx":
            from docx import Document
            from docx.text.paragraph import Paragraph
            document=Document(io.BytesIO(raw));pages=[]
            for index,block in enumerate(document.iter_inner_content(),1):
                if isinstance(block,Paragraph):
                    style=re.fullmatch(r"(?:Heading|标题)\s*([1-9])",block.style.name or "",re.I) if block.style else None
                    page=(f"正文块 {index} · ",block.text)
                    pages.append((*page,int(style[1])) if professional and style else page)
                else:
                    for rownum,row in enumerate(block.rows,1):
                        pages.append((f"正文块 {index} 表格行 {rownum} · "," | ".join(c.text for c in row.cells)))
        else:pages=[("",raw.decode("utf-8-sig"))]
        if professional:
            hierarchy={}
            for loc,content,header in norms.paragraphs(pages):
                owner=hierarchy[max(hierarchy)][0] if hierarchy else doc
                if header:
                    level,title=header
                    hierarchy={i:h for i,h in hierarchy.items() if i<level}
                    parent=hierarchy[max(hierarchy)][0] if hierarchy else doc
                    owner=node(f"section:{name}:{loc}",title,"章节" if level==1 else "条款")
                    hierarchy[level]=(owner,title)
                meta=dict({"source_title":name},**scoped)
                meta.update(source_profile=scoped,professional_schema=norms.SCHEMA,chunk_policy=[chunk_mode,chunk_chars],
                          section_path=" / ".join(h[1] for h in hierarchy.values()),content_kind="专业资料")
                begin=len(chunks)
                first=passage(owner,loc,content,meta)
                if header:edge(parent,"包含",owner,first)
                rules=norms.instructions(content)
                for chunk in chunks[begin:]:
                    pid=chunk["id"];text=chunk["text"]
                    for term in TERMS:
                        if term in text:edge(owner,"提及",node("entity:"+term,term,"主题"),pid)
                    bind_rules(chunk,rules)
            pages=[]
        owner=doc;chapter=doc
        for pref,text in pages:
            for i,line in enumerate(text.splitlines(),1):
                line=line.strip()
                if not line:continue
                loc=f"{pref}第 {i} 行"
                top=re.match(r"^第[零一二三四五六七八九十百\d]+章|^#\s",line)
                section=re.match(r"^\d+(?:\.\d+)+\s|^#{2,6}\s",line)
                if (top or section) and len(line)<120:
                    parent=doc if top else chapter
                    owner=node(f"section:{name}:{loc}",line,"章节" if top else "条款")
                    if top:chapter=owner
                    cid=passage(owner,loc,line);edge(parent,"包含",owner,cid)
                else:
                    cid=passage(owner,loc,line)
                # Each assertion cites the exact slice in which the term occurred.
                for c in reversed(chunks):
                    for term in TERMS:
                        if term in c["text"]:edge(owner,"提及",node("entity:"+term,term,"主题"),c["id"])
                    if c["id"]==cid:break
    if not chunks:raise ValueError("没有可索引的文本；扫描件请先进行 OCR")
    if len(edges)>30000:raise ValueError("单文件关系数超过限制")
    return dict(name=name,sha=digest,nodes=list(nodes.values()),edges=edges,chunks=chunks)
