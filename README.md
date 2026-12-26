◆◆「EvoNa プレイヤー」利用マニュアル◆◆<br>
<br>
<br>
■はじめに<br>
<br>
「EvoNa プレイヤー」は、動画や音声を再生するアプリです。<br>
以下の機能を持っています。<br>
・ローカル保存したコンテンツ（動画や音声）の再生<br>
・ローカル保存したコンテンツ（動画や音声）の部分切り出し<br>
・ローカル保存した動画からの音声抽出<br>
・YouTube動画再生（広告スキップ）<br>
・利用可能な場合、ゲームパッドを使用しての操作<br>
<br>
<br>
アプリのスクリーンショットを以下のURL（note.com）に掲載しています。<br>
よかったら、のぞいてみてください。<br>
https://note.com/puyon_7676/n/ncb094d0ffa6b<br>
https://note.com/puyon_7676/n/nbaf8c4ff75c0<br>
<br>
<br>
「EvoNa プレイヤー」（以降、本アプリと記します）は、Windows/Macで動作するアプリケーションです。<br>
Windows8.1/10/11、MacbookNeoで動作確認しています。<br>
<br>
本アプリは「Node.js」および「Electron」と呼ばれる技術を利用して作成しています。<br>
本アプリを利用するにあたり、「Node.js」および「Electron」を、利用するOSにあわせてインストールする必要があります。<br>
以降の「環境作成」をお読みいただき、「Node.jsインストール」「Electronインストール」と、本アプリのインストールを実施します。<br>
<br>
環境作成の概要：<br>
１．インストール先フォルダ作成<br>
２．Node.js インストール<br>
３．Electronインストール<br>
４．本アプリインストール<br>
<br>
また「部分切り出し」「音声抽出」を実施したい場合、「ffmpeg」を利用するOSにあわせてインストールする必要があります。<br>
<br>
（メモ）<br>
・インストールを実施するにはインターネット接続してある必要があります。<br>
・インストールして動作する際の記録メディア容量の目安は、560MBです。<br>
・「Node.js」は、OSが入ったHDD/SSDへインストールします。<br>
・他は、USB等の記録メディアへインストールしても動作します。<br>
<br>
<br>
■環境作成<br>
<br>
１．インストール先フォルダ作成<br>
　各OSを使用して、新規にフォルダを作成してください。<br>
　作成したフォルダへアプリケーションをインストールします。<br>
　作成したフォルダは、本アプリを使用する目的のためだけに使用するようにしてください。<br>
　本アプリが不要になった場合、まるごとフォルダを削除してください。<br>
<br>
<br>
２．Node.js インストール<br>
　「Node.js」は、利用しているOSにインストールします。<br>
　以下のURLを参照して、「Node.js」をインストールしてください。<br>
　<br>
　URL：https://nodejs.org<br>
<br>
<br>
３．Electronインストール<br>
　「Electron」は、新規に作成したフォルダ（以降、インストール先フォルダと記します）にインストールします。<br>
<br>
3-1．Windowsの場合<br>
①「コマンドプロンプト」を開きます。<br>
②インストール先フォルダに移動します。<br>
<br>
　　cd /d "インストール先フォルダ"<br>
<br>
③以下のコマンドを実行します。<br>
<br>
　　npm init -y<br>
　　npm install electron --save-dev		：win10/11の場合<br>
　　npm install electron@22 --save-dev	：win8.1の場合<br>
<br>
　コマンドを実行するとインストール先フォルダに「package.json」を作成します。<br>
<br>
④「package.json」を編集します。<br>
<br>
package.json の編集例：<br>
※ "main": "main.js" と "scripts": { "start": "electron ." } の2箇所を追加・修正します。<br>
<br>
{<br>
&bsp&&bsp&"name": "evonaplayer",<br>
&bsp&&bsp&"version": "1.0.0",<br>
&bsp&&bsp&"main": "main.js",<br>
&bsp&&bsp&"scripts": {<br>
&bsp&&bsp&&bsp&&bsp&"start": "electron ."<br>
&bsp&&bsp&},<br>
&bsp&&bsp&"devDependencies": {<br>
&bsp&&bsp&"electron": "^x.x.x" <br>
&bsp&&bsp&}<br>
}<br>
<br>
<br>
3-2．Macの場合<br>
①「ターミナル」を開きます。<br>
②インストール先フォルダに移動します。<br>
<br>
　　cd "インストール先フォルダ"<br>
<br>
③以下のコマンドを実行します。<br>
<br>
　　npm init -y<br>
　　npm install electron --save-dev<br>
<br>
④「package.json」を編集します。<br>
<br>
編集手順は「3-1」の「④」を参照してください。<br>
<br>
<br>
４．本アプリインストール<br>
①Windowsの場合、「コマンドプロンプト」を開きます。<br>
　Macの場合、「ターミナル」を開きます。<br>
②インストール先フォルダに移動します。<br>
③インストール先フォルダに本アプリが入ったzipファイルを解凍します。<br>
<br>
<br>
■本アプリの開始<br>
<br>
5-1．Windowsの場合<br>
①「コマンドプロンプト」を開きます。<br>
②インストール先フォルダに移動します。<br>
③以下のコマンドを実行します。<br>
　　【mp4/mp3の場合】call npm.cmd start -- --action=videoPlay<br>
　　【YouTubeの場合】call npm.cmd start -- --action=YtPlay<br>
<br>
※ 初回起動時のみ、必要なファイルをダウンロードします。<br>
<br>
<br>
5-2．Macの場合<br>
①「ターミナル」を開きます。<br>
②インストール先フォルダに移動します。<br>
③以下のコマンドを実行します。<br>
　　【mp4/mp3の場合】npm start -- --action=videoPlay<br>
　　【YouTubeの場合】npm start -- --action=YtPlay<br>
<br>
※ 初回起動時のみ、必要なファイルをダウンロードします。<br>
<br>
<br>
■「部分切り出し」「音声抽出」を実施したい場合<br>
<br>
6-1．Windowsの場合<br>
①「コマンドプロンプト」を開きます。<br>
②インストール先フォルダに移動します。<br>
③以下のURLを参照して、「ffmpeg」をダウンロードしてください。<br>
<br>
　https://www.gyan.dev/ffmpeg/builds/<br>
<br>
④インストール先フォルダに「importerTools」フォルダがあるので、「ffmpeg.exe」を「importerTools」フォルダへコピーしてください。<br>
⑤本アプリを実行している場合、閉じて再度実行してください。<br>
<br>
6-2．Macの場合<br>
①「ターミナル」を開きます。<br>
②インストール先フォルダに移動します。<br>
③以下のURLを参照して、「ffmpeg」をダウンロードしてください。<br>
<br>
　https://github.com/eugeneware/ffmpeg-static/releases<br>
　または<br>
　https://www.osxexperts.net/<br>
<br>
<br>
④インストール先フォルダに「importerTools」フォルダがあるので、「ffmpeg」を「importerTools」フォルダへコピーしてください。<br>
　※ffmpegが動作しない場合は、ターミナルで実行権限を付与してください。<br>
　　chmod +x importerTools/ffmpeg<br>
<br>
⑤本アプリを実行している場合、閉じて再度実行してください。<br>
<br>
<br>
■一時フォルダ作成について<br>
<br>
本アプリを実行すると、インストール先フォルダに以下のフォルダを自動作成します。<br>
<br>
　.electron_userdata.videoPlay<br>
　.electron_userdata.YtPlay<br>
<br>
これらのフォルダは、アプリ実行中は削除しないでください。<br>
アプリ終了後や、アプリが不要になった場合は削除しても構いません。<br>
