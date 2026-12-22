# Data dictionary

UTF-8. CSV files have a header and use commas. JSON Lines contains one object per line. Empty CSV cells and JSON null indicate missing or inapplicable metadata.

## data/questions.csv

| Field | Meaning |
| --- | --- |
| question_id | P01–P14 for OpenAI Progress or H01–H14 for HELM Classic |
| collection | Name of the source collection |
| title_ja, category_ja | Japanese title and topic |
| question_ja | Japanese rendering (P) or synopsis (H) |
| reference_ja | Japanese reference answer, H only |
| input_sha256 | SHA-256 of the English user message, UTF-8, including examples for H. No API envelope or added newline |
| helm_instance | Instance identifier in the selected HELM scenario |
| source_url | Original question page (P) or the davinci scenario file (H, large JSON) |
| question_url | Public comparison page |

## data/records.jsonl

| Field | Meaning |
| --- | --- |
| record_id | Case-sensitive question ID, hyphen and model ID. Use the question_id column for joins |
| question_id | Foreign key into questions.csv |
| model_id, model_name | Archive identifier and display name |
| model_year | Approximate year of first appearance of the model or snapshot |
| kind | response, observation or conclusion |
| words_en | English word count of the selected output, excluding continuations |
| recorded_at | ISO 8601 timestamp with time zone if known |
| model_path | Provider model identifier when recorded |
| max_tokens, temperature | Recorded limit and temperature when known |
| finish | stop, length or timeout for additional runs |
| retry | Boolean. True if a new attempt replaced the first output |
| translator | Translation model for a response |
| source_url, helm_index | Original location of an observation or conclusion, zero-based HELM request index if applicable |
| record_url | Direct link to the selected record on the research website |

Only one of the following payloads occurs in each record.

- **response** — answer_en and answer_ja. Four records include a separate continuation with en, ja, prompt, model, at, max, finish and translator. The continuation has its own timestamp and token limit.
- **observation** — observation_ja describes a published answer. The word count refers to that answer.
- **conclusion** — conclusion_ja summarizes the recorded output. Compare it with reference_ja when assessing the conclusion.

## data/index.csv

A projection of the records without answer text. has_continuation is 1 or 0. retry is True, False or blank. CSV fields are intended for filtering and joining to questions.csv.

## Example

Count English responses of exactly 50 words in P10, including source observations.

```python
import csv
with open("data/index.csv", encoding="utf8", newline="") as f:
    rows = [r for r in csv.DictReader(f) if r["question_id"] == "P10"]
print(sum(int(r["words_en"]) == 50 for r in rows), len(rows))  # 8 13
```
