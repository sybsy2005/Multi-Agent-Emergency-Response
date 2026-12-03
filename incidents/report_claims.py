"""Review assertions without detaching an action from its condition or its subject."""
import re


_CONDITION = re.compile(r"(?:若|如果|假如|一旦|仅当|只有|假设|待.{1,35}(?:回报|确认|核实)后|当.{1,40}时)")
_PREFIX = re.compile(r"^\s*(?:[>#*\-]+\s*)*(?:[（(]?[一二三四五六七八九十\d]+[.．、）)](?!\d)\s*)?")
_DEPENDENT = re.compile(r"^(?:据此|因此|所以|故|从而|则|方可|否则|由此|为此)")
_NEW_ACTION = re.compile(r"^(?:请|建议|可先|同时|另行|另请|先核|先联|联系|登记|核对|复呼|调取|向.{1,14}索取|若|如果|一旦|仅当|只有)")


def plain(text):
    return _PREFIX.sub("",text).replace("**","").replace("`","").strip()


def trim_empty_labels(text):
    """Remove Markdown labels whose last supporting paragraph was withheld."""
    kept=[]
    next_is_content=False
    for line in reversed(text.splitlines()):
        if line.strip():
            if re.fullmatch(r"\s*(?:[-*]\s+)?\*\*[^*\n]+?(?:[：:]\*\*|\*\*[：:])\s*",line):
                if not next_is_content:
                    continue
                next_is_content=False
            else:
                next_is_content=not line.lstrip().startswith(("#","【")) and line.strip()!="---"
        kept.append(line)
    return re.sub(r"\n(?:[ \t]*\n){2,}","\n\n","\n".join(reversed(kept))).strip()


def conditional(text):
    # A status in the condition does not establish a status in the consequence.
    start = re.split(r"[：:]", plain(text),maxsplit=1)
    content = start[-1] if len(start)==2 and len(start[0])<=10 else plain(text)
    if re.search(r"[。；;！？!?].*\S",content.rstrip("。；;！？!? ")):
        return False
    parts = re.split("[，,]",content,maxsplit=1)
    return len(parts)==2 and bool(_CONDITION.match(parts[0])) and bool(parts[1].strip())


def review_line(line, check):
    """check(fragment) returns the published fragment or None. Keep intact text verbatim."""
    def review(value):
        pieces = []
        rejected = False
        # Keep decimal numbers and Markdown syntax intact. Split a comma only when
        # the next clause starts an independent task; retain if/then as one unit.
        for sentence in re.findall(r"[^。；;！？!?]+[。；;！？!?]*",value):
            groups=[]
            for part in re.findall(r"[^，,]+[，,]*",sentence):
                if groups and _NEW_ACTION.match(plain(part)) and not _CONDITION.search(groups[-1]):
                    groups.append(part)
                elif groups:
                    groups[-1]+=part
                else:
                    groups.append(part)
            for group in groups:
                replacement = None if rejected and _DEPENDENT.match(plain(group)) else check(group)
                rejected = replacement != group
                if replacement is not None:
                    pieces.append(replacement)
        return "".join(pieces).rstrip("，,") or None

    if not line.strip():
        return line
    # A table cell's numeric value has meaning only in its row/column context.
    # Never detach it from a rejected facility, unit or patient category.
    if "|" in line and line.lstrip().startswith("|"):
        if check(line)==line:
            return line
        cells=line.strip().strip("|").split("|")
        safe=[]
        for cell in cells:
            item=review(cell)
            safe.append(item if item and not _DEPENDENT.match(plain(item)) else " 待核 ")
        return "|"+ "|".join(safe)+"|" if any(c.strip()!="待核" for c in safe) else None
    # Complete, source-verified claims (including coordinates containing commas)
    # should never be broken up by punctuation processing.
    if check(line)==line:
        return line
    return review(line)
