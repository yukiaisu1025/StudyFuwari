# 学校データについて

`schools.json` は、1行に1校の配列です：`[名前, 種類, 設置, 都道府県番号, 市区町村, 学科ごとの偏差値の目安（あるものだけ）]`

- 学校の一覧は、文部科学省「学校コード一覧」（2026年5月1日時点・暫定版）をもとにした [yhay81/gakko-code](https://github.com/yhay81/gakko-code)（MIT License）を加工して作りました。
- 偏差値の目安は、近畿の高校だけに入っています。Study Go と同じデータです。

## yhay81/gakko-code のライセンス

```
MIT License

Copyright (c) 2026 yhay81

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
