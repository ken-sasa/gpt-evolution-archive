# 収集方法と限界

## P01–P14

[OpenAI Progress](https://progress.openai.com/) の14問を掲載順に採用しました。公式掲載の5モデルについて、整形後の英語の語数と日本語の観察メモを記録しました。掲載元の生成日時・設定は不明です。

独自取得の8モデルには同じ英語の質問を送りました。初期の文章補完モデルと対話モデルでは、入力の扱いが異なります。

## H01–H14

[Stanford HELM Classic](https://crfm.stanford.edu/helm/classic/latest/) v0.3.0 の GSM8K（H01–H07）と Synthetic Reasoning Natural の easy（H08–H14）を使いました。

1. davinci、text-davinci-003、gpt-3.5-turbo-0301、gpt-3.5-turbo-0613 で例題を含む入力が一致する各課題1,000件を確認。
2. gpt-3.5-turbo-0613 の記録順に各7問を選択。各モデルの先頭の出力から結論を記録。
3. 新しい3モデルには同じ例題付き入力を送信。

原典の位置は `source_url` と `request_states[helm_index]` で示します。記録の照合には `request.prompt` の UTF-8 バイト列を改変せずに使います。日本語の設問は要旨であり、推論問題の規則を一部省略しています。

## 独自取得

2026年12月22日、Vercel AI Gateway 経由で英語入力をユーザーメッセージ1件として送りました。収集時に独自のシステム指示は加えていません。回答ごとにモデル識別子、取得日時、出力上限、終了理由、翻訳モデルを記録しました。

- P13-gpt-6-luna は同じ質問を再送し、再取得分を採用。
- P11-gpt-6.3-astra は出力上限、P13-gpt-5.4、P13-gpt-6.2-sol、P13-gpt-6.3-astra は時間切れ。初回の出力と追加応答を分離しました。

## 読み方

英語の語数は前後の空白を除き、連続する空白で分割した要素数です。記号やコードも含みます。P10では13件中8件が50語でした。語数だけでは、主題や内容の適切さを評価できません。

各組み合わせは原則1例です。収録年とモデル初出年、指示形式、出力上限が異なります。両セットをまとめた性能順位や世代差の因果推論には使えません。引用内容は原文と出典を確認してください。

## English summary

P uses 14 OpenAI Progress prompts. Five published outputs per question are described through notes. Eight additional models received the corresponding English user message. H uses two HELM Classic v0.3.0 tasks. We selected the first seven matched prompts per task in the order of the 0613 snapshot and retained the first archived completion for analysis. Three further models received the full few-shot prompt. Input fingerprints refer to the English message, including examples where applicable. The summaries are in Japanese.

Dates mark recorded observations when known. Word counts use whitespace-delimited English text and exclude follow-up completions. Four continuations are nested in their respective initial records. One retry replaces its original attempt. The verifier checks this snapshot and reconstructs the web data, without claiming that rerunning an API would reproduce the outputs.
