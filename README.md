# GPT Evolution Archive

[Webサイト](https://gpt.sasano.org/) · [モデル一覧](https://gpt.sasano.org/?page=models) · [収集方法](https://gpt.sasano.org/?page=method) · [Zenodo](https://doi.org/10.5281/zenodo.25528371) · [English](#english)

同じ問いに、歴代のGPTはどう答えたか。笹埜健斗ラボが公開記録と独自取得した回答を整理した比較資料です。

**v1.0.0**　2026年12月22日収録分　17モデル・28問・280件

| 質問セット | 問題数 | モデル数 | 独自取得 | 既存資料からの記録 |
| --- | ---: | ---: | ---: | ---: |
| [OpenAI Progress](https://gpt.sasano.org/?q=10) | 14 | 13 | 112 | 観察メモ 70 |
| [HELM Classic](https://gpt.sasano.org/?set=helm&q=1) | 14 | 7 | 42 | 結論 56 |

両セットに共通する3モデルはGPT-4o、GPT-5.4、GPT-6 Lunaです。初代GPT-3とGPT-3.5の比較にはHELMの別問題を使います。

## まず読む

[英語50語の物語](https://gpt.sasano.org/?q=10&models=gpt-4o,gpt-6.3-astra)では、GPT-4oはパンを焼く喜びを、GPT-6.3 Astraは40年後の再会を描きました。どちらも原文は50語です。

[調理時間の問題](https://gpt.sasano.org/?set=helm&q=1&models=davinci,gpt-3.5-turbo-0613)では、初代GPT-3とGPT-3.5の当時の記録を比較できます。

## ファイル

- [questions.csv](data/questions.csv)　設問、出典、英語入力の照合用ハッシュ
- [index.csv](data/index.csv)　全280件の索引。各行から該当する回答を開けます。
- [records.jsonl](data/records.jsonl)　1行1記録。独自取得分には英語原文と日本語訳を収録。
- [データ辞書](docs/DATA.md) · [研究方法と限界](docs/METHODS.md) · [利用条件](RIGHTS.md) · [引用情報](CITATION.cff)

## 検証

Python 3.10以降の標準ライブラリで動作します。APIキーやモデルの再実行は不要です。

```sh
python scripts/verify.py
```

GitHub版は次のコマンドで比較サイトを再構築できます。ブラウザで http://127.0.0.1:8080/ を開いてください。

```sh
python scripts/verify.py --build
python -m http.server 8080 --bind 127.0.0.1 --directory site
```

## 引用

笹埜健斗（2026）『GPT Evolution Archive』v1.0.0［データセット］．Zenodo．[https://doi.org/10.5281/zenodo.25528371](https://doi.org/10.5281/zenodo.25528371)

個別の記録には記録IDも添えてください。例　`P10-gpt-4o`

## English

GPT Evolution Archive is a historical comparison of GPT outputs curated by [Kento Sasano](https://orcid.org/0009-0009-3853-8029), Okayama University. It contains 280 question–model records from two separate 14-question collections, covering 17 distinct model IDs. The 154 independently collected responses include English text and Japanese translations. The other 126 entries document observations or conclusions with references to the original sources.

Each record represents a single selected example. Differences in collection dates, interfaces and generation settings limit inference about model capabilities. See [Methods](docs/METHODS.md) and the [data dictionary](docs/DATA.md).
