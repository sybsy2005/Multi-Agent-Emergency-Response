'use strict';

/* Report text stays in the assessment record; only its presentation is interpreted here. */
function formatReport(text) {
  const fragment=document.createDocumentFragment();
  const lines=String(text ?? '').replace(/\r\n?/g,'\n').split('\n');
  const heading=/^\s{0,3}(#{1,6})\s+(.+)$/;
  const item=/^\s*(?:([-+*])|(\d+)[.)、])\s+(.+)$/;
  const rule=/^(?:-{3,}|\*{3,}|_{3,}|═{3,}|─{3,})$/;
  const separator=cell=>/^:?-{3,}:?$/.test(cell.trim());
  function inline(parent, value) {
    const tokens=/(`[^`\n]+`|\*\*[^\n]+?\*\*|__[^\n]+?__|<br\s*\/?\s*>)/gi;
    let offset=0;
    for (const m of value.matchAll(tokens)) {
      parent.append(value.slice(offset,m.index));
      const token=m[0];
      if (/^<br/i.test(token)) parent.append(document.createElement('br'));
      else {
        const code=token.startsWith('`');
        const el=document.createElement(code?'code':'strong');
        const content=token.slice(code?1:2,code?-1:-2);
        if (code) el.textContent=content;
        else inline(el,content);
        parent.append(el);
      }
      offset=m.index+token.length;
    }
    parent.append(value.slice(offset));
  }
  function cells(line) {
    return line.trim().replace(/^\|/,'').replace(/(?<!\\)\|\s*$/,'')
      .split(/(?<!\\)\|/).map(c=>c.trim().replace(/\\\|/g,'|'));
  }
  function tableRows(parent,rows) {
    const container=document.createElement('div'), table=document.createElement('table');
    container.className='reader-table';container.tabIndex=0;
    const hasHeader=rows.length>1 && rows[1].every(separator);
    const columns=rows[0].length;
    const body=table.createTBody();
    for (const [i,row] of rows.entries()) {
      if (row.every(separator) || row.every(cell=>!cell)) continue;
      const isHeader=i===0 && hasHeader;
      const tr=(isHeader?table.createTHead():body).insertRow();
      // A ragged row has ambiguous column positions. Keep its values together.
      if (row.length!==columns) {
        const td=tr.insertCell();td.colSpan=columns;
        td.className='reader-unmapped';
        for (const value of row) {
          const line=document.createElement('div');inline(line,value);td.append(line);
        }
      } else for (const value of row) {
        const cell=document.createElement(isHeader?'th':'td');
        if(isHeader)cell.scope='col';
        inline(cell,value);tr.append(cell);
      }
    }
    container.append(table);parent.append(container);
  }
  function blocks(parent,rows) {
    for(let i=0;i<rows.length;) {
      const line=rows[i++], s=line.trim();
      if(!s)continue;
      const fence=s.match(/^(`{3,}|~{3,})([\w-]*)$/);
      if(fence) {
        const content=[];
        while(i<rows.length && rows[i].trim()!==fence[1])content.push(rows[i++]);
        if(i<rows.length)i++;
        if(/^(md|markdown)$/i.test(fence[2]))blocks(parent,content);
        else {const pre=document.createElement('pre');pre.textContent=content.join('\n');parent.append(pre);}
        continue;
      }
      if(s.startsWith('>')) {
        const quoted=[line.replace(/^\s*>\s?/,'')];
        while(i<rows.length && /^\s*>/.test(rows[i]))quoted.push(rows[i++].replace(/^\s*>\s?/,''));
        const el=document.createElement('blockquote');blocks(el,quoted);parent.append(el);continue;
      }
      const tableLine=v=>/^\s*\|/.test(v) || (v?.includes('|') && cells(v).length>1);
      if(tableLine(line) && (s.startsWith('|') || (i<rows.length && cells(rows[i]).every(separator)))) {
        const data=[cells(line)];
        while(i<rows.length && tableLine(rows[i]))data.push(cells(rows[i++]));
        tableRows(parent,data);continue;
      }
      if(rule.test(s)){parent.append(document.createElement('hr'));continue;}
      const h=line.match(heading);
      if(h || /^【[^】]+】$/.test(s)){
        const el=document.createElement(h && h[1].length>2?'h4':'h3');
        inline(el,h?h[2]:s);parent.append(el);continue;
      }
      let entry=line.match(item);
      if(entry) {
        const ordered=Boolean(entry[2]);
        const list=document.createElement(ordered?'ol':'ul');
        do {
          const li=document.createElement('li');
          if(ordered)li.value=Number(entry[2]);
          inline(li,entry[3]);list.append(li);
          entry=i<rows.length && rows[i].match(item);
          if(!entry || Boolean(entry[2])!==ordered)break;
          i++;
        } while(entry);
        parent.append(list);continue;
      }
      const el=document.createElement('p');inline(el,line);parent.append(el);
    }
  }
  blocks(fragment,lines);
  return fragment;
}

