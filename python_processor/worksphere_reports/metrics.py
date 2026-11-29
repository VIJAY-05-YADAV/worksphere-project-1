import csv, json
from collections import Counter
def stream_metrics(input_path, output_path, fmt="json"):
    counts=Counter(); total=0
    with open(input_path,newline="",encoding="utf-8") as f:
        for row in csv.DictReader(f):
            total+=1
            done=str(row.get("completed","")).lower() in ("true","1","yes")
            counts["completed" if done else "open"]+=1
            if row.get("overdue","").lower() in ("true","1","yes"): counts["overdue"]+=1
    result={"total":total,"completed":counts["completed"],"open":counts["open"],"overdue":counts["overdue"]}
    with open(output_path,"w",encoding="utf-8") as out:
        if fmt=="json": json.dump(result,out,indent=2)
        else:
            w=csv.writer(out); w.writerow(["metric","value"]); w.writerows(result.items())
    return result
