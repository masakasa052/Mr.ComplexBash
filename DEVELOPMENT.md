# パソコンでの起動方法

[README に戻る](README.md)

[English](#english)

ソースコードから起動する場合の手順です。試用版の ZIP をお持ちの方は、[よくある質問](docs/FAQ.md)をご覧ください。

## 初めて起動するとき

1. Python をインストールします。動作を確認した組み合わせは Python 3.12 と SymPy 1.14.0 です。
2. GitHub の「Code」→「Download ZIP」でソースコードを入手します。ZIP を展開し、`requirements.txt` と `ui` が入っているフォルダーを開きます。
3. そのフォルダーで PowerShell またはターミナルを開き、お使いの OS に合う手順に進みます。

上から1行ずつ実行してください。1行目で専用の Python 環境を作り、2行目で必要なソフトウェアをダウンロードし、3行目で起動します。

**2回目からは、同じフォルダーで最後の1行だけを実行してください。**

<a id="windows"></a>

## Windows（PowerShell）

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m ui.server --open
```

Windows で `python` が見つからず、Python ランチャーが使える場合は、最初の行を `py -3.12 -m venv .venv` に変更してください。

<a id="unix"></a>

## macOS・Linux・WSL

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m ui.server --open
```

## 起動と終了

ブラウザが開かない場合は、端末に表示された `http://127.0.0.1:…/` のアドレスを開いてください。使用中は端末を開いたままにします。終了するには端末で Ctrl+C を押してください。

Windows では、2回目からは `ui` フォルダーの `start.cmd` をダブルクリックしても起動できます。上の手順で作った `.venv` があれば、その中の Python を使います。

続けて計算するときの待ち時間を短くしたい場合は、最後の行の `--open` を `--resident --open` に変更してみてください。初回に起動した計算用の Python を再利用します。Windows では `ui/start_fast.cmd` でも試せます。

## ブラウザだけで計算する版を作る（開発者向け）

通常の起動にはこの作業は不要です。ブラウザ内で計算する版を試すには、Python 3.12 で次のコマンドを実行します。出力先には、まだ存在しないフォルダーを指定してください。

```sh
python -m ui.build_browser24 ../mr-site --links-only
python -m ui.check_release ../mr-site --links-only
python -m http.server 8765 --bind 127.0.0.1 --directory ../mr-site
```

初回は必要なファイルをダウンロードして内容を照合します。2行目では、保存したファイルから再構築して結果を比較します。3行目の実行後に同じパソコンで <http://127.0.0.1:8765/> を開いてください。終了するには Ctrl+C を押します。

<a id="english"></a>

## Local setup in English

Install Python 3.12. On GitHub, choose **Code → Download ZIP** and extract the archive. Open PowerShell or a terminal in the folder containing `requirements.txt`. Run the three commands for [Windows](#windows) or [macOS, Linux and WSL](#unix) in order. The second command downloads the dependencies. On later visits, run only the third command in the same folder. On Windows you can also double-click `ui/start.cmd` after setup.

Keep the terminal open while using Mr.ComplexBash. If your browser does not open, visit the local address printed in the terminal. Choose **English** in the toolbar. Press Ctrl+C in the terminal to stop the server.

To run calculations entirely in the browser, use the three commands immediately above this section with Python 3.12. Choose a new output folder. The first command downloads and checks the dependencies, the second compares an offline rebuild, and the third serves the files locally at <http://127.0.0.1:8765/>.

[よくある質問](docs/FAQ.md) ・ [作図データと通信](docs/PRIVACY.md) ・ [開発への参加](CONTRIBUTING.md)

[README に戻る](README.md)
