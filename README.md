このプロジェクトは進行中です。

# LMS-repoの概要

- このプロジェクトは、[Better-T-Stack](https://github.com/AmanVarshney01/create-better-t-stack)をベースに構築されています。
- LMS-repoは、大学現場において学生と教員それぞれの学習・教育環境を向上させることを目的とした学習管理システムです。このWebサービスの対象ユーザーは大学生および大学教授を想定しています。ユーザーの属性に基づき、提供されるサービスは異なります。現時点でLMS-repoが提供するサービスは以下に列挙するとおりです。
  | 属性 |                                   機能                                   |
  | ---- | :----------------------------------------------------------------------: |
  | 学生 | 履修登録、時間割の作成、スケジュールの作成・編集、課題の提出、通知の受信 |
  | 教員 |    講義の作成、アナウンスメントの作成、課題の作成、学生の提出物の採点    |
- デフォルトでは、新規登録時にユーザーは学生として登録されます。教員用の登録機能は未実装ですが、学生アカウントから教員アカウントへ切り替えできるように管理者へ変更申請できる機能を用意してあります。承認されれば教員アカウントでサービスを利用できます。
- アプリの使用例を確認したい場合は、ホームページの「チュートリアル」をご確認ください。

## 主要な使用技術

- **TypeScript** - 型安全なJavaScript拡張言語
- **React** - ユーザーインターフェースを構築するためのJavaScriptライブラリ
- **TanStack Router** - 型安全性の高いReactベースのルータ
- **TailwindCSS** - ユーティリティファーストのゼロランタイムCSSフレームワーク
- **Hero UI** - TailwindCSSとReact AriaをベースにしたUIコンポーネントライブラリ
- **Hono** - 軽量で高性能なWebフレームワーク
- **Bun** - JavaScriptランタイム、パッケージマネージャー、テストツール、ビルドツール
- **Drizzle** - TypeScript向けのORM
- **PostgreSQL** - リレーショナルデータベース
- **Better-Auth** - 認証・認可ライブラリ
- **Turborepo** - JS/TS向けのモノレポビルドシステム
- **Biome** - リンター、フォーマッター

使用技術の詳細は以下のページを参照してください。
[使用技術の詳細](https://docs.google.com/spreadsheets/d/1ulwv8rPPF7eSvMoAQ4dYs8eY2HbrgR318JS1peeHCcM/edit?gid=0#gid=0)

## システム構成図

LMS-repoのシステム構成図を以下に示します。このWebシステムは3層アーキテクチャを採用しています。プレゼンテーション層は画面を構成する要素（HTML/CSS/JS）を静的アセットとして扱い、配信します。Cloudflareがこの役割を担います。一方、アプリケーション層はHTMLを生成せず、ブラウザからの非同期リクエスト（fetch等）に対してJSON形式のデータのみを返します。すなわち、この層はWebAPIとして機能します。WebAPIはGoogle Cloud Run上で動作します。データ層にはRDBを採用し、マネージドデータベースとしてSupabaseが利用されています。ほとんどの業務はブラウザ・WebAPI・データベースの3層で完結しますが、一部の業務（ファイルのアップロードやリマインダーの送信など）にオブジェクトストレージ（Google Cloud Storage）やcronジョブスケジューラ（Google Cloud Scheduler）が利用されます。

![システム構成図](./docs/images/architecture.svg)

## プロジェクトの構成とデプロイフロー

このプロジェクトの構成は、フロントエンドとバックエンドが1つのリポジトリにまとめられるモノレポ構成となっています。
apps/webがフロントエンドアプリケーション、apps/serverがバックエンドアプリケーションに該当します。packages/*はapps/webとapps/serverの依存パッケージです。

```
lms-repo-with-hono-and-tanstack/
├──.github/
│   └── workflows/   # GitHub Actionsのワークフロー
├── apps/
│   ├── web/         # フロントエンドアプリケーション (React + TanStack Router)
│   └── server/      # バックエンドアプリケーション (Hono)
├── packages/
│   ├── api/         # APIルート（Hono）
│   ├── auth/        # 認証・認可ロジック（Better Auth）
│   ├── config/      # packages/の共通設定
│   ├── db/          # データベース（postgres）のスキーマとクエリ
│   ├── emails/      # メールテンプレートとResendのインスタンス生成
│   ├── env/         # 環境変数の設定
│   ├── shared/      # プロジェクト全体で使用するユーティリティ関数など
│   └── ui/          # Hero UIベースのコンポーネント
│
├── docker/
│   ├── docker-compose.dev.yml  # Docker Composeの開発環境設定ファイル
│   └── docker-compose.test.yml  # Docker Composeのテスト環境設定ファイル
│
├── docs/
│   └── images/    # 画像ファイル（システム構成図・デプロイフロー図）
│
│   （一部省略）
│
├── biome.json       # Biomeの設定ファイル
├── bun.lock         # Bunの依存関係ロックファイル
├── package.json     # ルートのパッケージ設定
├── turbo.json       # Turborepoの設定ファイル
└── wrangler.jsonc   # Cloudflare Pagesの設定ファイル
```

各アプリケーションのビルド後の成果物がCloudflare、Google Cloud Runにデプロイされます。ビルドツールとして前者はVite、後者はBunを用いています。apps/webのビルド手順はシンプルなので深く説明しません。apps/serverのビルド手順は次の図で示します。

```mermaid
flowchart LR
    PRUNE["1. Pruneステージ(oven/bun:1.5.0-slim)"]
    INSTALLER["2. Installerステージ(oven/bun:1.5.0-slim)"]
    BUILDER["3. Builderステージ(oven/bun:1.5.0-slim)"]
    RUNNER["4. Runnerステージ(distroless/base-debian13)"]

    PRUNE -->|"out/json/"| INSTALLER
    INSTALLER -->|"node_modules等"| BUILDER
    PRUNE -->|"out/full/"| BUILDER
    BUILDER -->|"server-bytecodeのみ"| RUNNER
```

apps/serverについては`apps/server/Dockerfile`で定義されたビルド手順に従ってDockerイメージが構築されます。上図のように4段階のビルドステージを経て、モノレポからserverに必要なファイルだけを抽出し、最終的にDistrolessイメージ上で動く単一バイナリを作ります。図中の`out/json/`や`out/full/`は`turbo prune ${APP_NAME} --docker`コマンドで生成される中間成果物です。`out/json/`の中身はAPP_NAMEと各対象パッケージのpackage.jsonです。一方、`out/full/`にはAPP_NAMEと各対象パッケージのソースコード一式が含まれます。前者はInstallerステージに渡されると依存関係のインストールに使用されます。後者はBuilderステージに渡され、Installerステージでインストールされた依存関係（`node_modules`）と合わせてビルドに使用されます。Builderステージでは以下のコマンドを実行し、ソースコード・依存ライブラリ・Bunランタイムを含めたStandalone Binary（単一実行可能バイナリ）を生成します。

```bash
bun build --compile --minify --sourcemap --bytecode ./src/index.ts --outfile server-bytecode
```

生成された`server-bytecode`は実行先のマシン上でBunやNode.jsなどのランタイムをインストールしなくても実行できます。`--minify --sourcemap --bytecode`は本番運用に向けた最適化オプションです。`--minify`は空白・改行の削除や変数名の短縮を行い、ファイルサイズを削減します。`--sourcemap`は元のTS/JSの行番号情報をzstd形式で圧縮してバイナリ内に埋め込み、デバッグ時に元のソースコードを参照できるようにします。`--bytecode`はソースコードを事前にJavaScriptCoreのバイトコード（.jsc）へコンパイルし、アプリの起動速度を向上させます。Standalone Binaryについての詳細はBun公式ページ（[Single-file executable](https://bun.com/docs/compiler/executables)）を参照してください。Runnerステージでは`server-bytecode`をDistrolessイメージにコピーし、`CMD`で実行します。Distrolessイメージはシェルやパッケージマネージャを持たない最小構成のため、RUN命令は実行できず、イメージサイズと攻撃面を抑えられます。  
apps/serverのビルド手順はやや複雑ですが、「Standalone Binary + Distroless」の構成には複数のメリットがあります。まとめると次のようになります。

- 最終イメージが軽量で、Artifact Registry へのプッシュ／プルや Cloud Run のコールドスタートが速くなりやすい
- 事前バンドル＆バイトコードコンパイルされているため、コンテナ起動時のモジュール解決やパース処理を抑えられる
- シェルやパッケージマネージャがないため、万一侵入されても任意コマンドを実行されにくい

2026/12/23 追記：Bun v1.5へのメジャーアップデートに伴い、ビルドコマンドを以下のように変更しました。

```bash
bun build --compile --minify --sourcemap --aot --trim ./src/index.ts --outfile server-aot
```

旧コマンドと異なり、こちらはネイティブコード（機械語）まで事前コンパイルします。`--aot`オプションを指定することで事前コンパイル可能になります。したがって、JITコンパイラが不要になり、実行時のメモリ使用量や起動時間が削減されます。`--trim`オプションを指定すると、AOTコンパイラがコード全体を静的解析し、使われていないBun/Node.jsの組み込みAPIや内部CLI機能をバイナリから削除します。詳細は[Compiler](https://bun.com/docs/compiler)をご覧ください。出力ファイルの名前は`server-aot`に変更されていますが、ビルド手順についての変更はありません。

apps/webとapps/serverのデプロイフローを比較すると次のようになります。

| 観点                         | deploy-cloudflare.yml（フロントエンド）            | deploy-cloud-run.yml（バックエンド）                           |
| ---------------------------- | -------------------------------------------------- | -------------------------------------------------------------- |
| 最終成果物                   | 静的アセット（apps/web/dist 内の HTML / CSS / JS） | コンテナイメージ（Distroless + 単一バイナリ）                  |
| ビルド実行場所               | GitHub Actions ランナー上で直接実行                | Docker のマルチステージコンテナ内で実行                        |
| ビルドツール                 | Vite（vite build）                                 | Bun（bun build --compile --bytecode または --aot）             |
| モノレポの絞り込み           | 全体を bun install し、ビルド時のみ --filter=web   | turbo prune server --docker で必要ファイルだけ事前抽出         |
| 実行環境（ランタイム）の同梱 | なし（ブラウザで実行されるため不要）               | あり（バイナリに Bun ランタイムを内蔵し、Distroless 上で起動） |
| 環境変数の注入タイミング     | ビルド時（VITE_* をバンドルに埋め込み）            | デプロイ／実行時（gcloud run deploy --set-env-vars）           |
| デプロイ先                   | Cloudflare Pages（静的ファイル配信）               | Artifact Registry → Cloud Run（HTTP サーバー起動）             |
| ビルド手順の複雑さ           | シンプル（1 ジョブ内で install → build → deploy）  | やや複雑（4 ステージ構成・イメージの push が必要）             |

![デプロイフロー図](./docs/images/deploy-flow.svg)

### Workload Identity 連携を用いた Cloud Run デプロイの流れ

上の「CI/CDパイプライン」図に書ききれない`deploy-cloud-run.yml`の詳細は、以下のシーケンス図に示します。長期のサービスアカウントキーをリポジトリのSecretsに保存せず、GitHubのOIDCトークンとGoogle CloudのWorkload Identity連携（WIF）のDirect Resource Access方式を使って短命のフェデレーションアクセストークンを取得し、Artifact RegistryへのイメージpushとCloud Runへのデプロイを行います。

```mermaid
sequenceDiagram
    autonumber
    actor Dev as 開発者
    participant GHA as GitHub Actions<br/>Runner / auth@v2
    participant OIDC as GitHub OIDC<br/>Provider
    participant STS as Google Cloud<br/>Security Token Service
    participant WIF as Google Cloud<br/>Workload Identity Federation
    participant AR as Artifact Registry
    participant CR as Cloud Run

    Dev->>GHA: main ブランチへの push
    Note over GHA: lint ジョブ（biome ci .）成功後に deploy-server を開始

    rect rgb(59, 130, 246, 0.12)
        Note over GHA,WIF: 1. Workload Identity 連携による認証（Direct Resource Access）
        GHA->>OIDC: OIDC JWT の発行を要求（id-token: write）
        OIDC-->>GHA: 署名付き OIDC JWT を返却<br/>(sub / repository / ref 等のクレームを含む)
        GHA->>STS: OIDC JWT と WORKLOAD_IDENTITY_PROVIDER を送信
        STS->>WIF: プロバイダ設定（属性マッピング・属性条件）を参照して検証
        Note over WIF: 属性条件:<br/>attribute.repository == "SrKtym/lms-repo-with-hono-and-tanstack"<br/>&& assertion.ref == "refs/heads/main"
        alt 条件一致（対象リポジトリの main ブランチ）
            WIF-->>STS: 検証成功
            STS-->>GHA: 短命のフェデレーションアクセストークンを返却
        else 条件不一致（別リポジトリ / 別ブランチ）
            WIF-->>STS: 検証失敗
            STS-->>GHA: 認証拒否（トークン発行せず終了）
        end
    end

    rect rgb(34, 197, 94, 0.12)
        Note over GHA,AR: 2. イメージのビルドとプッシュ
        GHA->>GHA: setup-gcloud@v2 & gcloud auth configure-docker
        GHA->>GHA: docker build（apps/server/Dockerfile）
        GHA->>AR: docker push（フェデレーションアクセストークンで認証）
        AR-->>GHA: イメージの保存完了
    end

    rect rgb(168, 85, 247, 0.12)
        Note over GHA,CR: 3. Cloud Run へのデプロイ
        GHA->>GHA: prod-ca-2021.crt を Base64 エンコード
        GHA->>CR: gcloud run deploy（--image / --set-env-vars）
        CR->>AR: 最新コンテナイメージを Pull
        AR-->>CR: イメージを返却
        CR-->>GHA: 新リビジョン起動・デプロイ完了
    end
```

## 画面構成図

このWebアプリケーションの画面構成図（サイトマップ）は以下のようになります。サイト全体を「ランディングページ → カテゴリページ」の階層で整理し、URLに親子関係があるなら、サブページを`$`で表現します。図中の`$course-id`・`$assignment-id`はそれぞれ動的に変化する講義IDと課題IDを示すパスパラメータです。この画面構成図は機能単位（認証関連・学生用・教員用）でまとめられたWebページ群とそれらをリンクするヘッダメニューやボタンのみを表示しています。ボタンをクリックすることで指定されたリンクへ遷移するというシンプルな画面遷移のみを示しており、これはTanstack Routerにおいては`<Link />`コンポーネントで実装される部分にあたります。一方、副作用を伴うナビゲーション、すなわち`navigate()`、`redirect()`によるナビゲーションは次の画面遷移図で示します。

```mermaid
flowchart TD
    subgraph LP["ランディングページ"]
        TOP["ランディング<br/>/"]
    end

    subgraph AUTH["認証関連ページ"]
        SIGNIN["サインイン<br/>/sign-in"]
        SIGNUP["サインアップ<br/>/sign-up"]
        OTP["OTP/TOTP認証<br/>/verify-otp"]
        RESET_REQ["パスワードの変更・再設定の申請<br/>/request-reset-password"]
        RESET["パスワードの変更・再設定<br/>/reset-password"]
        SET_2FA["2要素認証の設定<br/>/set-twofactor"]
        PASSKEY["パスキーの追加<br/>/add-passkey"]
    end

    subgraph STUDENT["学生用ページ"]
        NAV_S["ナビバー<br/>学生用レイアウト"]
        DASH["ダッシュボード<br/>/dashboard"]
        REG["履修登録<br/>/register-courses"]
        MYC["履修一覧<br/>/my-courses"]
        MYC_DETAIL["登録講義の詳細<br/>/my-courses/$course-id"]
        ASGN["各講義の課題の詳細<br/>/my-courses/$course-id/assignments/$assignment-id"]
        NOTIF["通知<br/>/notifications"]
        SCHED["スケジュール<br/>/schedules"]
        PROFILE_S["プロフィールと設定<br/>/profile"]
    end

    subgraph PROF["教員用ページ"]
        NAV_P["ナビバー<br/>教員用レイアウト"]
        PROF_TOP["講義管理<br/>/prof/my-courses"]
        PROF_DETAIL["作成講義の詳細<br/>/prof/my-courses/$course-id"]
        PROF_ASGN["各講義の課題の詳細<br/>/prof/my-courses/$course-id/assignments/$assignment-id"]
        PROFILE_P["プロフィールと設定<br/>/profile"]
    end

    TOP -->|"「はじめての方」ボタン"| SIGNUP
    TOP -->|"「ダッシュボードへ」ボタン"| DASH

    SIGNIN -->|"「アカウントをお持ちでない方」ボタン"| SIGNUP
    SIGNUP -->|"「アカウントをお持ちの方」ボタン"| SIGNIN
    SIGNIN -->|"「パスワードをお忘れの方」ボタン"| RESET_REQ
    RESET_REQ -->|"「サインインに戻る」ボタン"| SIGNIN
    RESET_REQ --> RESET
    RESET -->|"「サインインに戻る」ボタン"| SIGNIN
    SIGNIN --> OTP
    SIGNIN --> DASH
    OTP --> DASH
    SIGNUP --> SET_2FA
    SET_2FA -->|"「今はしない」ボタン"| PASSKEY
    PASSKEY -->|"「今はしない」ボタン"| DASH

    NAV_S -->|"「ダッシュボード」ボタン"| DASH
    NAV_S -->|"「履修登録」ボタン"| REG
    NAV_S -->|"「履修一覧」ボタン"| MYC
    NAV_S -->|"「通知」ボタン"| NOTIF
    NAV_S -->|"「スケジュール」ボタン"| SCHED
    NAV_S -->|"「プロフィールと設定」ボタン"| PROFILE_S
    MYC -->|"「詳細を見る」ボタン"| MYC_DETAIL
    MYC -->|"「履修登録へ」ボタン"| REG
    MYC_DETAIL -->|"「戻る」ボタン"| MYC
    MYC_DETAIL -->|"「課題名」カード"| ASGN
    ASGN -->|"「戻る」ボタン"| MYC_DETAIL

    NAV_P -->|"「講義管理」ボタン"| PROF_TOP
    NAV_P -->|"「プロフィールと設定」ボタン"| PROFILE_P
    PROF_TOP -->|"「詳細を見る」ボタン"| PROF_DETAIL
    PROF_DETAIL -->|"「戻る」ボタン"| PROF_TOP
    PROF_DETAIL -->|"「課題名」カード"| PROF_ASGN
    PROF_ASGN -->|"「戻る」ボタン"| PROF_DETAIL

    PROFILE_S -->|"「設定ページへ」ボタン"| SET_2FA
    PROFILE_S -->|"「設定ページへ」ボタン"| PASSKEY
    PROFILE_P -->|"「設定ページへ」ボタン"| SET_2FA
    PROFILE_P -->|"「設定ページへ」ボタン"| PASSKEY

    classDef landing fill:#DAE8FC,stroke:#6c8ebf,color:#000
    classDef auth fill:#D5E8D4,stroke:#82b366,color:#000
    classDef app fill:#E1D5E7,stroke:#9673a6,color:#000
    classDef nav fill:#FFF2CC,stroke:#d6b656,color:#000
    class TOP landing
    class SIGNIN,SIGNUP,OTP,RESET_REQ,RESET,SET_2FA,PASSKEY auth
    class DASH,REG,MYC,MYC_DETAIL,ASGN,NOTIF,SCHED,PROFILE_S,PROF_TOP,PROF_DETAIL,PROF_ASGN,PROFILE_P app
    class NAV_S,NAV_P nav
```

## 画面遷移図

画面間の遷移をユースケース別に示します。実際のルートファイル内の `navigate()`、`redirect()`、`Link` の記述に基づいています。ただし、`<Link />`コンポーネントによるナビゲーションは画面構成図に作図されているので、ここでは省略します。

### 認証関連フロー（サインアップ、サインイン、パスワード再設定）

```mermaid
flowchart TD
    TOP["/（ランディングページ）"]
    TOP --> DASH_GUARD{"ログイン済み?"}
    TOP --> SIGNUP["/sign-up（サインアップ）"]
    SIGNIN["/sign-in（サインイン）"]
    SET_2FA["/set-twofactor（2要素認証の設定）"]
    VERIFY["/verify-otp （OTP認証）"]
    ADD_PASSKEY["/add-passkey （パスキー追加）"]
    RESET_REQ["/request-reset-password（パスワード再設定申請）"]
    RESET["/reset-password （パスワード再設定）"]

    SIGNIN -->|2FA有効時| VERIFY
    SIGNIN -->|メール・パスワード認証成功| DASH_GUARD
    SIGNIN -->|ソーシャルログイン成功| DASH_GUARD
    SIGNIN -->|パスキー認証成功| DASH_GUARD
    VERIFY -->|OTP認証成功| DASH_GUARD
    SIGNIN <--> SIGNUP
    SIGNIN <--> RESET_REQ
    RESET_REQ -->|本人確認メール送信| RESET
    RESET <--> SIGNIN
    SIGNUP -->|本人確認メール送信| SET_2FA
    SET_2FA -->|2FA設定またはスキップ| ADD_PASSKEY
    ADD_PASSKEY -->|パスキー追加またはスキップ| DASH_GUARD
```

### ロールによる画面振り分け

ログイン後はユーザーの `role`（student / professor）に応じて遷移先が分岐します。`_my-page`配下は未ログイン時に `/sign-in` へリダイレクトされます。

```mermaid
flowchart TD
    LOGIN["ログイン成功"] --> GUARD{"セッションあり?"}
    GUARD -->|なし| SIGNIN["/sign-in へリダイレクト"]
    GUARD -->|あり| DASH["/dashboard（学生用ページ）"]

    DASH --> ROLE{"role判定"}
    ROLE -->|professor| PROF_REDIRECT["/prof/my-courses へリダイレクト"]

    PROF["/prof"] -->|アクセス時| PROF_REDIRECT
    PROF_REDIRECT --> PROF_GUARD{"role判定"}
    PROF_GUARD -->|student| DASH
    PROF_GUARD -->|professor| PROF_PAGE["/prof/my-courses（教員用ページ）"]
```

## 外部連携（WebAPI）仕様書

フロントエンド（`apps/web`）とバックエンド（`apps/server`）間のAPI仕様です。Hono RPC（`packages/api`）で提供され、ベースパスは `/api` です。

### 共通仕様

- **認証**：Better-AuthのセッションCookieを使用します。`/api/auth/`* はBetter-Authが処理し、その他の `/api/`* エンドポイントは認証ミドルウェアによりセッションが必須です（未認証時は `401 {"error": "not authenticated"}`）
- **認可**：エンドポイントごとに `student` / `professor` / `admin` のロール制限、および講義・課題へのアクセス権チェック（`requireRole`、`requireCourseAccess`、`requireAssignmentAccess`）を行います。権限不足時は `403` または `404` を返します
- **バリデーション**：リクエストボディ・クエリはZodスキーマで検証し、失敗時は複数のエラーがある場合、最初のエラーのメッセージを `400 {"error": "<最初のエラーメッセージ>"}` として返します
- **公開エンドポイント**：`POST /api/notifications/reminder` のみ認証不要で、Google Cloud SchedulerからのOIDCトークンで保護されます
- **ファイルアップロード**：本番環境では署名付きURL（GCS）を発行する方式を採用しています。`GCS_EMULATOR_HOST` 設定時は開発用のプロキシ／フォームアップロードAPIが有効になります

### 認証API（Better-Auth）

`/api/auth/*` はBetter-Authが処理します。主なエンドポイントは以下の通りです。

| API名                    | メソッド | パス                      | リクエストパラメータ        | レスポンス                                        | 機能概要                                                                                                  |
| ------------------------ | -------- | ------------------------- | --------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| メールアドレスでログイン | POST     | /api/auth/sign-in/email   | body: email, password       | 200: セッション / 2FA有効時は `twoFactorRedirect` | メールアドレスとパスワードで認証しセッションを発行します。二要素認証が有効な場合はOTP認証画面へ誘導します |
| 新規ユーザー登録         | POST     | /api/auth/sign-up/email   | body: email, password, name | 200: ユーザー作成                                 | メールアドレス・パスワード・氏名を指定してアカウントを新規作成します                                      |
| セッション取得           | GET      | /api/auth/get-session     | なし（Cookie）              | 200: セッション情報 / 401                         | 現在ログイン中のセッション情報（ユーザー・ロール等）を取得します                                          |
| パスキーでログイン       | POST     | /api/auth/sign-in/passkey | なし                        | 200: セッション / 401                             | 登録済みパスキーを用いたパスワードレス認証でログインします                                                |
| 二要素認証               | POST     | /api/auth/two-factor/*    | OTP・バックアップコード等   | 200: 検証結果                                     | TOTPまたはバックアップコードによる二要素認証を実行します                                                  |

### 講義（/api/courses）

| API名            | メソッド | パス                               | リクエストパラメータ                                                                                                  | レスポンス                                | 機能概要                                         |
| ---------------- | -------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------ |
| 講義作成         | POST     | /api/courses                       | body: name, targetGrade(1-4), weekdays(月-金), period(1-5), credits(1-4), requirements(必修/選択必修/任意), classRoom | 201: 作成結果 / 400: バリデーションエラー | 教員が担当学科の講義を新規作成します             |
| 作成講義一覧取得 | GET      | /api/courses/creations             | なし                                                                                                                  | 200: 自身が作成した講義一覧               | ログイン中の教員が作成した講義の一覧を取得します |
| 講義検索         | GET      | /api/courses                       | query: weekdays, period, limit, offset                                                                                | 200: 講義一覧（ページネーション）         | 曜日・時限で絞り込んだ講義を検索します           |
| 修了単位数取得   | GET      | /api/courses/completed-credits     | なし                                                                                                                  | 200: 修了済み単位数の合計                 | 学生が修了した講義の単位数合計を取得します       |
| 履修メンバー取得 | GET      | /api/courses/:course-id/members    | path: course-id                                                                                                       | 200: 履修メンバー一覧                     | 指定した講義を履修している学生の一覧を取得します |
| 履修登録         | POST     | /api/courses/:course-id/register   | path: course-id                                                                                                       | 200: 履修登録結果                         | 学生が講義の履修を登録します                     |
| 履修解除         | DELETE   | /api/courses/:course-id/unregister | path: course-id                                                                                                       | 200: 履修解除結果                         | 学生が講義の履修登録を取り消します               |
| 履修講義一覧取得 | GET      | /api/courses/registrations         | なし                                                                                                                  | 200: 履修登録済み講義一覧                 | 学生が履修登録している講義の一覧を取得します     |
| 履修確定         | PATCH    | /api/courses/registrations/confirm | なし                                                                                                                  | 200: 履修確定結果                         | 仮登録状態の履修を確定します                     |

### アナウンスメント（/api/courses/:course-id/announcements）

| API名                    | メソッド | パス                                  | リクエストパラメータ                                                    | レスポンス                                | 機能概要                                                 |
| ------------------------ | -------- | ------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------- | -------------------------------------------------------- |
| アナウンスメント作成     | POST     | /api/courses/:course-id/announcements | path: course-id, body: title, description, type(資料/アンケート/その他) | 201: 作成メッセージ（登録者へメール送信） | 講義に関するお知らせを作成し、履修学生へメール通知します |
| アナウンスメント一覧取得 | GET      | /api/courses/:course-id/announcements | path: course-id                                                         | 200: アナウンスメント一覧                 | 指定した講義のお知らせ一覧を取得します                   |

### 課題（/api/courses/:course-id/assignments）

| API名        | メソッド | パス                                               | リクエストパラメータ                                                                                            | レスポンス                                | 機能概要                                       |
| ------------ | -------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ---------------------------------------------- |
| 課題作成     | POST     | /api/courses/:course-id/assignments                | path: course-id, body: title, description, points(0-100), dueDate(未来), format(text/pdf/excel/word/powerpoint) | 201: 作成メッセージ（登録者へメール送信） | 講義の課題を作成し、履修学生へメール通知します |
| 課題一覧取得 | GET      | /api/courses/:course-id/assignments                | path: course-id                                                                                                 | 200: 課題一覧                             | 指定した講義の課題一覧を取得します             |
| 課題詳細取得 | GET      | /api/courses/:course-id/assignments/:assignment-id | path: course-id, assignment-id                                                                                  | 200: 課題詳細                             | 指定した課題の詳細情報を取得します             |

### コメント（/api/courses/:course-id/assignments/:assignment-id/comments）

| API名            | メソッド | パス                                                        | リクエストパラメータ                                     | レスポンス        | 機能概要                                   |
| ---------------- | -------- | ----------------------------------------------------------- | -------------------------------------------------------- | ----------------- | ------------------------------------------ |
| コメント投稿     | POST     | /api/courses/:course-id/assignments/:assignment-id/comments | path: course-id, assignment-id, body: content(1-500文字) | 201: 作成結果     | 課題に対してコメントを投稿します           |
| コメント一覧取得 | GET      | /api/courses/:course-id/assignments/:assignment-id/comments | path: course-id, assignment-id                           | 200: コメント一覧 | 課題に投稿されたコメントの一覧を取得します |

### 提出物（/api/courses/:course-id/assignments/:assignment-id/submissions）

学生の提出は「署名付きURL発行 → GCSへ直接アップロード → メタデータ登録」の3段階で行います。

| API名                          | メソッド | パス                                                                              | リクエストパラメータ                                                                                   | レスポンス                                            | 機能概要                                                                     |
| ------------------------------ | -------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- | ---------------------------------------------------------------------------- |
| 署名付きURL発行                | POST     | /api/courses/:course-id/assignments/:assignment-id/submissions/signed-urls        | path: course-id, assignment-id, body: [{fileName, fileType, fileSize}]                                 | 200: [{fileName, signedUrl, objectName}]（15分有効）  | GCSへの直接アップロード用の署名付きURLを一括発行します                       |
| ファイルアップロード（開発用） | POST     | /api/courses/:course-id/assignments/:assignment-id/submissions/upload             | path: course-id, assignment-id, form: files（開発用エミュレータ）                                      | 200: アップロード済みメタデータ一覧                   | GCSエミュレータ環境でファイルを直接アップロードします                        |
| 提出メタデータ登録             | POST     | /api/courses/:course-id/assignments/:assignment-id/submissions/files              | path: course-id, assignment-id, body: {metadataList: [{objectName, originalName, mimeType, fileSize}]} | 200: 登録結果（ステータスを提出済みに更新）           | アップロード済みファイルのメタデータを一括登録し、提出ステータスを更新します |
| 提出ファイル一覧取得           | GET      | /api/courses/:course-id/assignments/:assignment-id/submissions/files              | path: course-id, assignment-id                                                                         | 200: 自身のファイルメタデータ一覧                     | ログイン中の学生が提出したファイルのメタデータ一覧を取得します               |
| ダウンロードURL発行            | GET      | /api/courses/:course-id/assignments/:assignment-id/submissions/files/:id/download | path: course-id, assignment-id, id                                                                     | 200: {signedUrl, fileName}（15分有効）                | 提出ファイルのダウンロード用署名付きURLを発行します                          |
| ファイルプロキシ取得（開発用） | GET      | /api/courses/:course-id/assignments/:assignment-id/submissions/files/:id/proxy    | path: course-id, assignment-id, id                                                                     | 200: ファイル本体（開発用エミュレータ）               | GCSエミュレータ環境でファイル本体をプロキシ配信します                        |
| ファイル削除                   | DELETE   | /api/courses/:course-id/assignments/:assignment-id/submissions/files/:id          | path: course-id, assignment-id, id                                                                     | 200: 削除結果                                         | GCS上のファイルとメタデータを削除し、提出ステータスを同期します              |
| テキスト提出                   | POST     | /api/courses/:course-id/assignments/:assignment-id/submissions/text               | path: course-id, assignment-id, body: {title, description}                                             | 200: 登録結果（ステータスを提出済みに更新）           | テキスト形式で課題を提出します                                               |
| テキスト提出取得               | GET      | /api/courses/:course-id/assignments/:assignment-id/submissions/text               | path: course-id, assignment-id                                                                         | 200: 自身のテキスト提出物                             | ログイン中の学生のテキスト提出物を取得します                                 |
| テキスト提出削除               | DELETE   | /api/courses/:course-id/assignments/:assignment-id/submissions/text/:id           | path: course-id, assignment-id, id                                                                     | 200: 削除結果                                         | テキスト提出物を削除し、提出ステータスを同期します                           |
| 提出ステータス取得             | GET      | /api/courses/:course-id/assignments/:assignment-id/submissions/status             | path: course-id, assignment-id                                                                         | 200: 提出ステータス（未提出/提出済み/評定済み・点数） | 課題に対する自身の提出ステータスを取得します                                 |
| 全提出物一覧取得               | GET      | /api/courses/:course-id/assignments/:assignment-id/submissions                    | query: limit, offset                                                                                   | 200: 全学生の提出物一覧（無限スクロール）             | 課題に対する全学生の提出物をページネーションで取得します                     |
| 採点                           | POST     | /api/courses/:course-id/assignments/:assignment-id/submissions/grade              | path: course-id, assignment-id, body: {userId, score}                                                  | 200: 採点結果 / 400: 配点超過                         | 教員が学生の提出物に点数を付けます                                           |

### ダッシュボード（/api/dashboard）

| API名                        | メソッド | パス                   | リクエストパラメータ | レスポンス                                                               | 機能概要                                               |
| ---------------------------- | -------- | ---------------------- | -------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------ |
| ダッシュボード集約データ取得 | GET      | /api/dashboard/summary | なし                 | 200: {registrations, schedules, notifications, assignments, submissions} | 学生ダッシュボードに必要なデータを一括で集約取得します |

### 通知（/api/notifications）

| API名            | メソッド | パス                                             | リクエストパラメータ                    | レスポンス                        | 機能概要                                                                                            |
| ---------------- | -------- | ------------------------------------------------ | --------------------------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------- |
| 通知一覧取得     | GET      | /api/notifications                               | query: limit, offset                    | 200: 通知一覧（ページネーション） | ログイン中のユーザー宛の通知をページネーションで取得します                                          |
| 通知件数取得     | GET      | /api/notifications/count                         | query: filter(all/unread/read, 任意)    | 200: 通知件数                     | フィルタ条件に応じた通知の件数を取得します                                                          |
| 全通知既読       | PATCH    | /api/notifications/mark-as-read                  | なし                                    | 200: 全通知を既読に更新           | 未読の通知をすべて既読にします                                                                      |
| 通知既読         | PATCH    | /api/notifications/:notification-id/mark-as-read | path: notification-id                   | 200: 指定通知を既読に更新         | 指定した通知を既読にします                                                                          |
| 通知削除         | DELETE   | /api/notifications/:notification-id              | path: notification-id（省略時は全削除） | 200: 削除結果                     | 指定した通知（省略時は全件）を削除します                                                            |
| リマインダー作成 | POST     | /api/notifications/reminder                      | なし（OIDC認証）                        | 201: リマインダー作成＋メール送信 | 期限が近い課題のリマインダーを作成し、対象ユーザーへメール送信します（Cloud Schedulerから定期実行） |

### 教員プロフィール（/api/professors）

| API名                | メソッド | パス                       | リクエストパラメータ | レスポンス                          | 機能概要                                       |
| -------------------- | -------- | -------------------------- | -------------------- | ----------------------------------- | ---------------------------------------------- |
| 教員所属登録         | POST     | /api/professors/me/profile | body: departmentName | 201: 登録結果                       | 教員が所属する学科を登録します                 |
| 教員プロフィール取得 | GET      | /api/professors/me/profile | なし                 | 200: プロフィール情報 / 404: 未登録 | ログイン中の教員のプロフィール情報を取得します |

### スケジュール（/api/schedules）

| API名                  | メソッド | パス                        | リクエストパラメータ                                                                       | レスポンス                  | 機能概要                                                   |
| ---------------------- | -------- | --------------------------- | ------------------------------------------------------------------------------------------ | --------------------------- | ---------------------------------------------------------- |
| スケジュール作成・更新 | POST     | /api/schedules              | body: id(任意・指定時は更新), title, description, startTime, endTime, theme(#RRGGBB, 任意) | 200: 作成/更新結果          | スケジュールを新規作成または更新します                     |
| スケジュール一覧取得   | GET      | /api/schedules              | なし                                                                                       | 200: 自身のスケジュール一覧 | ログイン中のユーザーが作成したスケジュール一覧を取得します |
| スケジュール削除       | DELETE   | /api/schedules/:schedule-id | path: schedule-id                                                                          | 200: 削除結果               | 指定したスケジュールを削除します                           |

### 設定（/api/settings）

| API名              | メソッド | パス                             | リクエストパラメータ                                                                             | レスポンス          | 機能概要                             |
| ------------------ | -------- | -------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------- | ------------------------------------ |
| メール通知設定更新 | POST     | /api/settings/email-notification | body: {announcementsEmail, assignmentsEmail, submissionsEmail, evaluationsEmail, remindersEmail} | 200: 更新結果       | 各種通知のメール受信設定を更新します |
| メール通知設定取得 | GET      | /api/settings/email-notification | なし                                                                                             | 200: メール通知設定 | 現在のメール通知設定を取得します     |

### 学生プロフィール・ロール変更（/api/students）

| API名                | メソッド | パス                                 | リクエストパラメータ             | レスポンス                                    | 機能概要                                                 |
| -------------------- | -------- | ------------------------------------ | -------------------------------- | --------------------------------------------- | -------------------------------------------------------- |
| ロール変更申請       | POST     | /api/students/me/role-change-request | なし                             | 200: 申請完了メッセージ（管理者へメール送信） | 学生が教員アカウントへの変更を申請し、管理者へ通知します |
| 学生所属登録         | POST     | /api/students/me/profile             | body: grade(1-4), departmentName | 201: 登録結果                                 | 学生の学年と所属学科を登録します                         |
| 学生プロフィール取得 | GET      | /api/students/me/profile             | なし                             | 200: 学生情報 / 404: 未登録                   | ログイン中の学生のプロフィール情報を取得します           |

## ER図

データベースの論理設計について説明します。packages/db内にはこのWebアプリケーションで使用するデータベースのスキーマが定義されています。drizzle ORMを使って、TypeScriptで2つのスキーマ「better_auth」、「public」が記述されています。「better_auth」は認証情報（ユーザー、セッション、トークンなど）を格納するスキーマで、「public」はアプリケーションの主要な業務データ（講義、課題、スケジュールなど）を格納するデフォルトのスキーマです。前者は認証・認可ライブラリのBetter-Authが提供するスキーマであり、以下のコマンドで生成されます（Better-Auth公式ドキュメント参照: https://better-auth.com/docs/concepts/cli ）。

```bash
bun x auth@latest generate
```

以下に各スキーマのER図を示します。ER図はIE記法で表現しています。`PK`は主キー、`FK`は外部キー、`UK`は一意制約を示します。なお、`REGISTRATION`、`SUBMISSION_STATUS`、`USER_NOTIFICATIONS`は複合主キーを持つテーブルです。

### better_authスキーマ（認証・認可）

Better-Authが提供する認証関連テーブルです。前述したコマンドを実行することで生成されるため、手動で編集する必要はありませんが、userテーブルのroleカラムに独自のcheck制約を追加しています。

```mermaid
erDiagram
    USER {
        string id PK
        string name
        string email UK
        boolean email_verified
        string image
        timestamp created_at
        timestamp updated_at
        string username UK
        string display_username
        string role
        boolean banned
        string ban_reason
        timestamp ban_expires
        boolean two_factor_enabled
    }
    ACCOUNT {
        string id PK
        string account_id
        string provider_id
        string user_id FK
        string access_token
        string refresh_token
        string id_token
        timestamp access_token_expires_at
        timestamp refresh_token_expires_at
        string scope
        string password
        timestamp created_at
        timestamp updated_at
    }
    PASSKEY {
        string id PK
        string name
        string public_key
        string user_id FK
        string credential_id
        int counter
        string device_type
        boolean backed_up
        string transports
        timestamp created_at
        string aaguid
    }
    SESSION {
        string id PK
        timestamp expires_at
        string token UK
        timestamp created_at
        timestamp updated_at
        string ip_address
        string user_agent
        string user_id FK
    }
    TWO_FACTOR {
        string id PK
        string secret
        string backup_codes
        boolean verified
        string user_id FK
    }
    VERIFICATION {
        string id PK
        string identifier
        string value
        timestamp expires_at
        timestamp created_at
        timestamp updated_at
    }

    USER ||--o{ ACCOUNT : ""
    USER ||--o{ PASSKEY : ""
    USER ||--o{ SESSION : ""
    USER ||--o{ TWO_FACTOR : ""
```

### publicスキーマ（業務データ）

学部・学科・ユーザー属性・講義・課題・提出物・通知・スケジュールなどの業務テーブル（計16テーブル）です。見やすさのため、ドメインごとに3つの図に分割しています。`USER`は`better_auth`スキーマのテーブルであり、各所で`user.id`を参照します。図中で他の図に属するテーブルは、参照関係を示すため主キーのみを記載した簡易表現としています。

#### 組織・ユーザー

大学の組織構造（学部→学科）と、学生・教員のユーザー属性、メール通知設定を管理するテーブル群です。DDL上では親子関係のある子テーブルの外部キーにNotNull制約が設定されていますが、業務上の制約に従って1:0..Nと1:1..Nを区別しています。1つの学部には最低1つの学科が存在し、1つの学科には最低1人の教員が所属するというのは自然だと思います。したがって、学部-学科、学科-教員の関係は1:1..Nとしています。一方、学生が1人も所属しない学科が存在する可能性は現実的に極めて低いですが、学科-学生の関係は1:0..Nとしています。ユーザー-学生とユーザー-教員の関係については、ユーザーはどちらか一方にしか属さないため1:0..1で表現します。論理設計と物理設計にわずかな違いがありますが、あくまでもER図は業務上の制約を正確に表現することを重視しています。

```mermaid
erDiagram
    USER {
        string id PK
    }
    FACULTIES {
        string id PK
        string name UK
    }
    DEPARTMENTS {
        string id PK
        string name UK
        string faculty_id FK
        int required_credits
    }
    PROFESSORS {
        string id PK
        string department_id FK
    }
    STUDENTS {
        string id PK
        int grade
        string department_id FK
    }
    EMAIL_NOTIFICATION_SETTINGS {
        string user_id PK,FK
        boolean announcements_email
        boolean assignments_email
        boolean submissions_email
        boolean evaluations_email
        boolean reminders_email
    }

    USER |o--|| STUDENTS : "user_id"
    USER |o--|| PROFESSORS : "user_id"
    USER ||--|| EMAIL_NOTIFICATION_SETTINGS : "user_id"

    FACULTIES ||--|{ DEPARTMENTS : "faculty_id"
    DEPARTMENTS ||--|{ PROFESSORS : "department_id"
    DEPARTMENTS ||--o{ STUDENTS : "department_id"
```

#### 講義・課題・提出物

講義情報、履修登録、アナウンスメント、課題とその提出物（テキスト・ファイル）、コメント、提出状況を管理するテーブル群です。ここでも先ほどと同様に業務上の制約に従って1:0..Nと1:1..Nを区別しています。1つの学科に属する講義は必ず1つ以上存在し、教員は自身が担当する講義を複数受け持つことができるため、学科-講義と教員-講義はともに1:1..1です。また、提出状況は「未提出」「提出済」「採点済」の3状態のどれかであり、ユーザーごと、課題ごとに1件の提出状況レコードを持つため、ユーザー-提出状況と課題-提出状況は1:1..Nです。その他のテーブル間の関係はすべて1:0..Nです。

```mermaid
erDiagram
    USER {
        string id PK
    }
    DEPARTMENTS {
        string id PK
    }
    PROFESSORS {
        string id PK
    }
    COURSES {
        string id PK
        string name
        int target_grade
        int weekdays
        int period
        int credits
        requirements requirements
        string class_room
        string department_id FK
        string professor_id FK
    }
    REGISTRATION {
        string user_id PK,FK
        string course_id PK,FK
        boolean is_checked
        boolean is_completed
    }
    ANNOUNCEMENTS {
        string id PK
        string title
        string description
        string type
        timestamp created_at
        timestamp updated_at
        string course_id FK
    }
    ASSIGNMENTS {
        string id PK
        string title
        string description
        int points
        timestamp due_date
        string format
        timestamp created_at
        timestamp updated_at
        string course_id FK
    }
    TEXT_SUBMISSIONS {
        string id PK
        string assignment_id FK
        string title
        string description
        timestamp created_at
        timestamp updated_at
        string created_by FK
    }
    FILE_SUBMISSIONS_METADATA {
        string id PK
        string assignment_id FK
        string bucket
        string object_name
        string original_name
        string mime_type
        int file_size
        timestamp created_at
        timestamp updated_at
        string created_by FK
    }
    COMMENTS {
        string id PK
        string content
        timestamp created_at
        timestamp updated_at
        string created_by FK
        string assignment_id FK
    }
    SUBMISSION_STATUS {
        string user_id PK,FK
        string assignment_id PK,FK
        string status
        int score
    }

    USER ||--o{ REGISTRATION : "user_id"
    USER ||--o{ COMMENTS : "created_by"
    USER ||--o{ FILE_SUBMISSIONS_METADATA : "created_by"
    USER ||--o{ TEXT_SUBMISSIONS : "created_by"
    USER ||--|{ SUBMISSION_STATUS : "user_id"

    DEPARTMENTS ||--|{ COURSES : "department_id"
    PROFESSORS ||--|{ COURSES : "professor_id"
    COURSES ||--o{ REGISTRATION : "course_id"
    COURSES ||--o{ ANNOUNCEMENTS : "course_id"
    COURSES ||--o{ ASSIGNMENTS : "course_id"
    ASSIGNMENTS ||--o{ TEXT_SUBMISSIONS : "assignment_id"
    ASSIGNMENTS ||--o{ FILE_SUBMISSIONS_METADATA : "assignment_id"
    ASSIGNMENTS ||--o{ COMMENTS : "assignment_id"
    ASSIGNMENTS ||--|{ SUBMISSION_STATUS : "assignment_id"
```

#### 通知・スケジュール

お知らせ通知と、ユーザーが作成するスケジュールを管理するテーブル群です。

```mermaid
erDiagram
    USER {
        string id PK
    }
    ASSIGNMENTS {
        string id PK
    }
    NOTIFICATIONS {
        string id PK
        string title
        string description
        string type
        string assignment_id FK
        timestamp created_at
    }
    USER_NOTIFICATIONS {
        string user_id PK,FK
        string notification_id PK,FK
        boolean is_read
    }
    SCHEDULES {
        string id PK
        string title
        string description
        timestamp start_time
        timestamp end_time
        timestamp created_at
        timestamp updated_at
        string theme
        string created_by FK
    }

    USER ||--o{ USER_NOTIFICATIONS : "user_id"
    USER ||--o{ SCHEDULES : "created_by"

    ASSIGNMENTS |o--o{ NOTIFICATIONS : "assignment_id"
    NOTIFICATIONS ||--o{ USER_NOTIFICATIONS : "notification_id"
```

## ローカル環境での起動方法

あらかじめBunをグローバルインストールしておく必要があります。Bunのインストールについては公式ドキュメントを参照してください。ホストにプロジェクトをクローンした後、以下のコマンドを実行してください。

```bash
bun install
```

WSL2環境で依存パッケージのインストールが失敗する場合、/etc/wsl.conf に

```ini
[interop]
appendWindowsPath = false
```

を追加し、
`wsl --shutdown`
でwslを再起動してみてください。

インストールが完了したら、以下のコマンドを実行することで開発サーバーを起動できます。

```bash
bun run dev
```

本プロジェクトではPostgreSQLデータベースを使用するので、その構築も行います。Dockerコンテナ上でPostgreSQLを起動するため、事前にDockerをインストールしておく必要があります。インストール済みの場合は、必要な環境変数を記述した.env.db.devファイルをpackages/dbに作成し、以下のコマンドを実行してデータベースを起動します。なお、.env.db.devのテンプレートファイルは.env.db.dev.exampleです。このファイルに倣って環境変数を設定してください。

```bash
bun run docker:up
```

このコマンドにより、`docker/docker-compose.dev.yml` に定義されたDockerコンテナが起動します。なお、データベースだけでなく開発環境で疑似的にファイルのアップロードやダウンロードを行うためのGCSエミュレータも起動します。スキーマの作成とマイグレーションを行うには、以下のコマンドを実行してください。

スキーマの生成

```bash
bun run db:generate
```

スキーマのマイグレーション

```bash
bun run db:migrate
```

マイグレーションが完了したら、初期データ（モックデータ）をデータベースに挿入します。

```bash
bun run db:seed
```

以上のセットアップによって、開発環境を再現できます（Windows, WSL2でのみ検証済み）。

## 技術選定の理由

以下では、開発者自身の視点で技術選定の理由や工夫した点、苦労した点、反省点などを記述します。  
まずは、技術選定の理由についてです。上記に示した技術構成に至るまで何度も練り直しを行いましたが、選定の判断軸となっていたものを挙げると次のようになります。

1. サービスの運用コストがほぼゼロである
2. 自分の技術スキルに照らして学習コスト（開発コスト）が低い
3. 流行りの技術あるいは広く開発者に使われている技術である
4. 型安全性が高い
5. 汎用性の高い技術である
6. 疎結合性が高い
7. 標準化されている
8. エコシステムが充実している
9. パフォーマンスが良い
10. セキュリティが考慮されている

はじめにインフラ層について見ていきます。この層での技術選定で最も重視したのは1の予算制約です。Google CloudにはCloud SQLと呼ばれるマネージドRDBがありますが、有料のためSupabaseで代用しました。無料で利用できるクラウドデータベースは他にもありますが、Supabaseではリージョンを東京（asia-northeast1）に指定でき、Cloud RunやCloud Storageのリージョンと一致させることができます。このため、データ転送時のレイテンシを抑えることができるというメリットを享受できます。フロントエンドアプリケーションのデプロイ先として選んだCloudflareはパフォーマンスとセキュリティの面で優れています。CDN（Content Delivery Network）による高速なコンテンツ配信が可能で、グローバルユーザーへのアクセス速度を向上させることができます。また、SSL/TLS証明書の自動発行・更新が可能で、WAF（Web Application Firewall）によるセキュリティ保護、DDoS攻撃セキュリティ保護、DDoS攻撃対策も提供されます。なお、Cloudflareは権威DNSサーバーとしても利用しています。  
アプリケーション層で使用するフレームワークにはReactやHonoを選びました。Reactはモダンなフロントエンド開発に適したライブラリであり、Honoは軽量で高速なWebフレームワークです。プロジェクト全体でTypeScriptを使用するなら、型安全性を高め、開発効率と保守性を両立させるうえでこの組み合わせが良いと考えました。このフルスタックアプリケーションはSPA（Single Page Application）として設計されています。すなわち、サーバー（Cloudflare）から単一のWebページを構成するHTML、CSS、JavaScriptを配信し、クライアントにおいてユーザー操作に応じたデータの送受信やUIの更新を行います。SPAではHistoryAPIを使った画面遷移を実装するためにルーターが必要になります。このルーターにも選択肢が複数ありますが、型安全性の観点から優れているTanstack Routerを採用しました。SPAの画面描画はクライアント上で行われるため（CSR）、初期表示の遅さや検索エンジンにインデックスされにくいという問題があります。根本的な解決策にはならないですが、Tanstack Routerのプリフェッチ機能を活用することでユーザーがページ遷移する前に必要なデータを事前に取得し、表示を高速化することができます。クライアントからデータを取得したり、更新したりする際にはデータベースへアクセスする必要がありますが、この仲介をHonoで構築されたWeb APIが担います。Hono以外にも候補はありましたが、TypeScriptと相性がよく、軽量で高速、Web標準に準拠した設計であることからHonoを選択しました。サーバーサイドでJavaScriptを実行するためには、JavaScriptランタイムが必要です。このプロジェクトではBunを採用しました。運用実績やエコシステムの充実性を考慮するとNode.jsの方が優位ですが、新規の個人開発においてはBunの方が向いていると考えました。JavaScriptランタイムとしてだけではなく、パッケージマネージャーやビルドツールとしても利用できるため、開発効率を高めることができます。  
その他、開発ツールについてもいくつか言及します。Dockerは開発用のデータベースやGoogle Cloud Storageのエミュレーター環境を構築するために使用しています。個人で開発するうえでは必須ではないかもしれませんが、多くの開発者に支持され、実務では使用する場面が多いと感じたのでこのプロジェクトでも導入してみました。DrizzleはTypeScript向けのORM（Object-Relational Mapping）です。データベースのCRUD操作を生のSQLではなく、型安全なTypeScriptのコードで記述できるため、開発効率と保守性を両立させることができます。Turborepoはモノレポ向けのツールです。複数のパッケージがプロジェクト内にある際に、それらの依存関係を解析して効率的にビルドやテストを実行できます。

## 工夫した点・苦労した点

工夫とまでは言えないかもしれませんが、ソフトウェア開発におけるアンチパターンをできるだけ避けて実装してきました。例えば、このプロジェクトでは次に挙げるようなアンチパターンが潜在します。

- Reactコンポーネントの肥大化
- ReactのProps drilling
- データベースからリソースを取得する際のN+1問題
- ポリモーフィック関連のデータベース設計  
  など

他にもたくさん挙げられますが、これらの問題を１つひとつ解消していき品質の高いアプリケーションを目指しました。何か特別な機能を施したりはせず、シンプルさを重視しました。あえて工夫したところを挙げるならUIにアニメーションを加えたり、サーバーからの応答を待たずにUIを即座に書き換える（楽観的更新）ことでUXの向上を目指しました。  
苦労したことはいくつかありますが、全体を通して大変だったのは個々の技術を統合していくことでした。公式ドキュメントに記載されているならその手順に従って進めていけば簡単にできますが、比較的新しいフレームワーク、ライブラリにはほかの技術とどのように組み合わせるのか書かれていないことがあります。こうなるとエンジニア向けのコミュニティサイトやブログ、AIを使って調べ上げて解決することになります。作成したアプリケーションを本番環境で運用する際には対応する言語やフレームワーク、サービス上の制約について理解しておく必要があります。アプリケーションに実装した機能が期待通りに動作しない可能性があるためです。LMS-repoのバックエンド部分を支えるBunは、Cloud Runが提供するbuildpacksのサポート対象ではありません。そのため、自前のDockerfileでDockerイメージをビルドする必要があります。また、LMS-repoでは使用していない技術ですが、Server-Sent EventsやWebSocketのようなサーバープッシュ技術を使う場合、各プラットフォームでの対応状況やサービスの仕様上課される制約について知っておく必要があります。特にサーバーレス環境で運用する場合、長時間の接続維持を要する処理は不向きであるため、アプリケーションの要件を満たす仕様なのか注意深く確認すべきです。私はアプリケーションの開発に専念してインフラ面をどのように構築するかを後回しにしていたので、デプロイ前に本番環境に合わせて何度かコードを書き直す手間が発生しました。実のところ、プロジェクトの初期段階で念入りに要件定義を行っておけば、そこまで苦労することでもないと思います。

## 反省点

反省すべきことは複数ありますが、開発期間が長くなってしまったことはとりわけ大きな反省点です。開発期間が長くなってしまった第一の理由は、どのような技術構成で作るかを十分に考えずに流行っているフレームワークなどを使って開発を進めたことやそれらの技術の学習に時間を要したことです。私はHTML・CSS・JavaScriptの学習から始めてその流れでReact・Next.jsの学習を進めていたので、開発初期の頃はNext.jsベースのフルスタックアプリケーションを作る予定でした。Next.jsはフロントエンドとバックエンドの両面でさまざまな機能があり、これ1つで初心者でも比較的簡単にWebアプリケーションを作れます。作ったアプリケーションをVercel（開発元が提供するPaaS）にデプロイすれば、Next.jsのSSRやSSGを活用でき、パフォーマンスの面で十分優れたWebサービスを提供できます。GitHubと連携すればCI/CDの構築も不要です。設計から開発、運用まで手軽に出来て良いのですが、Web開発の学習素材としては良くないと感じました。固有の技術が多く汎用性がないためです。基本的にNext.jsはサーバーコンポーネント（Server Components）でデータフェッチを行い、サーバーアクション（Server Actions）を使ってデータの作成・更新・削除を行うので、わざわざAPIを設計する必要がありません。また、これらサーバーサイドの機能を支えるFlight Protocolと呼ばれるシリアライズフォーマットは標準化されていない独自仕様です。サーバーとクライアントのバンドル境界を定義するディレクティブ（use serverやuse client）も独自仕様です。そのため、Next.jsを使って実装した機能が他のフレームワークでは再現できないこともあります。今回自分が作成したアプリケーションはあくまでポートフォリオにすぎないですが、ビジネス用途で長期的に運用することを考えた場合ベンダーロックインのリスクは回避するべきです。  
開発期間が長くなった理由をもう一つ挙げるとすれば、フロントエンドから開発したことです。データベースやAPIの設計を固めて実装フェーズまで進むと、後から大きく仕様変更することはほとんどないと思います。一方、フロントエンドはユーザーと接触する領域であり、利便性向上のために頻繫に仕様変更が生じる可能性があります。開発効率を考えた場合、バックエンド（インフラも含めて）からフロントエンドの順番に手を付けた方が良いでしょう。  
試行錯誤の末、上記に示した技術構成に至りました。学習と開発の期間を合わせると約2年経過してしまいました。実際の開発現場においては納期があるので、もっと速やかに進められるようにしていきたいです。

## 今後の課題・展望

以下では、今後挑戦してみたいことや自身のプロダクトを改良するならどのような機能を実装したいかについて言及します。  
今回のWeb開発においてあまり考慮しなかった要素があります。それは非機能要件に該当するアクセシビリティやSEOについてです。サービスを収益化して多くのユーザーを集めるなら、パフォーマンスやセキュリティだけでなくこういった要素にも注目し実装していく必要があります。実のところ、HeroUIがアクセシビリティを重視したReactAriaをベースに設計されているため、改善する箇所は少ないと思います。今後アクセシビリティやSEOについて体系的に学んでいきたいです。  
また、インフラ技術の勉強も少しやりましたが、PaaSを利用しているので実質クラウド事業者（Google、Cloudflare）がインフラ面の運用・保守を担当しています。個人開発のWebサービスを運用する場合、大抵IaaSよりもPaaSの方が費用対効果が大きいのでCloud RunやCloudflare Pagesを利用しています。今回は仮想マシンの管理やハードウェアリソース、サーバーのスケーリング、ネットワークの管理などには触れられなかったので、これらのインフラ領域にもいつか挑戦してみたいです。  
このLMS-repoに新規機能を加えるならAI技術を活用した機能を導入してみたいです。私は大学時代に統計学に興味を持ち、統計理論の学習とPythonを使った実践的なデータ分析を行った経験があります。その延長で機械学習に触れることがあり、当初からAI分野への注目度が高かったという背景もあって、自分もAIが関心の対象にありました。同じ頃、Pythonも人気を博していました。プログラミング初学者に優しい言語と言われていたので、これを使ってAI技術を活用したアプリケーションを開発してみたいという理想があったのですが、結局断念しました。理由としては、Pythonを使ったAI関連の仕事が少ないうえに専門性が高く要求スキルが高かったからです。私が見た限りでは、AI分野の開発エンジニアの求人には大抵理工系の修士以上が求められます。実際、初学者が機械学習やディープラーニングの理論をきちんと理解してその応用でAI開発しようとするのは一筋縄ではいかないでしょうし、いつか挫折すると思います。ただ、最近は飛躍的にAI技術が発達し、AWSやGoogle Cloudなどのクラウドサービスが提供する生成AI開発プラットフォーム上で既存のモデルをベースにカスタマイズして利用できるようになっています。初学者でも手軽にAI技術を扱えるようになってきたと思います。LMS-repoではPDFやWord、Excelなどのドキュメントを扱うのでRAG（Retrieval-Augmented Generation: 検索拡張生成）技術を活用した機能を実装できるとサービスの品質向上に繋がると期待できます。例えば、チャットボットを用意することで「△△の講義で配布された資料の内容を要約して」という質問に対して、該当する講義資料を参照して回答できます。近年のLLM（Large Language Models: 大規模言語モデル）のようなAI技術について詳しくは知らないですが、この分野にも挑戦していきたいと思います。
