# ai-company-navi（to-x-ai.com）作業メモ

- ローカル: `~/projects/ai-company-navi`／remote: `webmaster0818/ai-service`（SSHエイリアス `github.com-webmaster0818-ai-service`）
- **デプロイは方式B**: `npm run build` → `rsync -a --delete --exclude .git out/ ~/projects/ai-service-deploy/` → deploy リポで commit・`git push origin HEAD:main`。**ソースへの push だけでは本番に出ない**
- 公開前チェック: `python3 ~/.openclaw/workspace/site-precheck.py out --origin https://to-x-ai.com`（1項目でも落ちたら出さない）
- 本番確認: `curl https://to-x-ai.com/sitemap.xml | grep -c "<loc>"` がローカル `out/sitemap.xml` と一致してから。GSC は `https://to-x-ai.com/` プロパティに sitemap を送信
- データの設計は `data/schema.md`。会社を足す手順: `data/candidates.json` に追記 → `python3 scripts/fetch-service-facts.py --new` → 根拠文を1領域ずつ読む → サービスページを `data/category-keep.json`（keep／facts）、外す領域を `data/category-reject.json` に理由つきで書く → `--rescore --dry` で差分0 → build → precheck → deploy
- 根拠はサービスページに限る（トップ・コラム・事例・プレスリリースは不可）。架空の値は書かない

## 作業ログ

### 2026-10-09
- **keep を料金欄・実績欄に拡張**: `category-keep.json` に `"facts"` を新設（書けるのは `priceDisclosed / priceNote / priceSource / casesDisclosed / casesCount / casesSource` の6つ＝`FACT_KEEP_FIELDS`。それ以外は起動時に止める）。`apply_keeps()` が領域の後に当てる。`--rescore --dry` の差分表示にもこの6フィールドを追加
- **手修正の実数**: キャッシュから全79社を再判定して現行と比べ、11社26フィールドが違った。うち手修正は **9社17フィールド**（デジライズ1・カラクリ1・ジオコード1・LIG2・ソフトバンク3・ID3・NRIセキュア1・JetB3・アノテテ2）→ facts に登録。アムール（5）・Beyont（4）は手修正ではなく巡回結果の揺れ（例: Beyont の priceDisclosed True→None）なので登録せず。実際に `--rescore` を回す前に dry の表示で見る
- **証明（10/8 と同じ `--only` 方式）**: facts 無しの keep で 10社（上記9社＋Advanced AI Partners）を `--rescore --dry --only` → **10社とも料金欄が自動抽出の値に戻る**（例: JetB priceDisclosed False→True・月額75,000円／ソフトバンク priceSource が SoftVoice → paytoku2 のモバイル料金ページ）。facts 有りで同じ10社 → **差分あり 0社 / 1社 ×10**。ログ: `/tmp/only-nofacts.log` `/tmp/only-facts.log`
- ⚠️ **全社一括の `--rescore --dry` は 2回とも完走せず**。1回目は背景実行の10分上限で停止、2回目・3回目は 45社目 LionAI（`https://www.lion-ai.co.jp/`、curl は 0.08s で 200）で10分以上止まった＝JS描画のフォールバック（Chrome 3回＋virtual-time）がページごとに走っている。次回は LionAI のキャッシュ状態を見てから、全社分は `nohup` で回す
- **Advanced AI Partners を追加（78→79社・95ページ・AEO 16→17・Web制作 19→20）**: 根拠は `/ai-solutions`（「AIサイト制作・AEO対策」「コーポレートサイト・LP制作」）・`/coe-consulting`・`/ambassador-program`（AI戦略研修）。llmo / ai-kaihatsu / gyomu-jidoka / data-kiban / rag は理由つきで reject（AI検索最適化は AEO の見出しラベル・PoC は事例と研修・業務自動化は講座名・データ基盤はコンサル提供項目の一節・RAG は xAI の保有ノウハウ）。料金は FAQ「無料ヒアリング後に概算を提示」で要問合せ扱い。社名は `/company` の「株式会社Advanced AI Partners」（設立 2025年4月8日・港区）
- 見送り: ウィルゲート（`/promonista/servicelist/llmo/`。LLMO・45万円〜/月の料金公開あり。薄い領域の AEO/Web制作には当たらないので今回は見送り＝次の候補）、プエンテ（PUENTE AEO Booster は SaaS で、会社の公式サイト・サービスページを特定できず）、オロ・フルスピード（公式トップに AIO/LLMO のサービスページ導線なし）
- precheck ✅ 全項目OK → deploy `612b352`（ai-service-deploy）→ 本番 sitemap 95 URL・`/company/aaip/` 200・AEO「企業17社」・Web制作「企業20社」を確認。GSC sitemap 送信 2回（1回目は CF 反映前で 94 を取得。2回目 00:30Z は pending）

### 2026-10-10
- **GMOサイバーセキュリティ byイエラエ・三井物産セキュアディレクション（MBSD）を追加（79→81社・97ページ・AIガバナンス 16→18）**。薄い領域（AIガバナンス）狙い
  - GMO: 根拠 `/service/ai/`（AIセキュリティ対策＝AIアプリケーション診断・AIエージェントペネトレーションテスト）。naisei-shien（JC-STAR評価内製化支援コース・脆弱性診断の内製化）／dx-consul（対象者「DX推進担当者様」）／gyomu-jidoka（診断対象のAIエージェントの説明）は reject。料金は Webアプリ診断の「16,500円〜/月・30万円・60万円〜（税抜）」を出典つきで記載し、AIセキュリティ対策はお見積もりと明記（NRIセキュアと同じ扱い）。実績「診断件数16,000件」は脆弱性診断全体と明記。社名・設立 2013年2月22日は `/company/`
  - MBSD: 根拠 `/solutions/ai/`（AIセキュリティ教育・AIシステムに対するセキュリティ診断・アドバイザリ・AI TRiSM）。ai-kaihatsu（導入文「AI開発におけるセキュリティ」）／rag（AI TRiSM の項目⑨「RAGなどを活用しセキュリティ業務を支援」）は reject。料金は公開を確認できず未確認。実績は「公共・政府機関実績 70件以上（過去5年間の累計）」。社名・設立 2001年3月23日は `/company/profile/`。`/solutions/ai/ai_education/`（eラーニング＋ハンズオン研修）は自動判定に掛からず、AIセキュリティの研修で「生成AI研修」に当たるか判断が要るので今回は付けていない
  - `--only` dry で 2社とも差分0。全社一括 dry は実施せず（LionAI 停止のため）
- 見送り: サクラサクマーケティング（`/services/llmo/` は LLMO のみ。ウィルゲートと同じ理由で対象外）、ラック（`/service/` に AI のサービスページ導線なし。AI関連はコラム・プレスのみ）
- precheck ✅ 全項目OK → source `742838b` → deploy `35672a8`（ai-service-deploy）→ 本番 sitemap 97 URL・`/company/gmo-cybersecurity/` `/company/mbsd/` 200・AIガバナンス「企業18社」を確認。GSC sitemap 送信（00:23Z・pending。前回取得分は 95）

### 2026-10-11
- **有限会社バンブーハウス・株式会社CREVIA・株式会社仁頼を追加（81→84社・100ページ・AEO 17→19・Web制作 20→23）**。薄い領域（AEO/Web制作）狙い
  - バンブーハウス: 根拠 `/ai-ready/`（AEO対策の無料相談「AI検索対策（AEO/GEO/LLMO）」）＝aeo・llmo／`/price/`（AI検索対応のホームページ制作費用）＝web-seisaku／`/business/ai/`（AI活用型Webシステム開発のAIチャットボット）＝chatbot。ai-agent（料金ページのメニュー内コラム見出し）／gazo-onsei（AI搭載CMSのFAQ「画像解析はGemini」）／rag（チャットボット費用の「RAG連携ありなら上がります」）は reject。料金は `/price/` の LP18万円〜ほか4段階（AEO/GEO 全プラン標準搭載）。実績「累計制作実績 600+」はHP制作全体と明記。社名・設立 1999年10月1日・世田谷区・6名は `/company/`
  - CREVIA: 根拠 `/services`（「AI検索対応サービス（GEO・AEO・LLMO）」月額33,000円〜）＝aeo・llmo／`/homepage`（AI完全自動運用ホームページ制作・制作費30万円から）＝web-seisaku。専用ページ `/seo-geo` には AEO の語がないので一覧ページを根拠にした。社名・設立 2025年1月27日・熊本市は `/about`
  - 仁頼: 根拠 `/geo-hack/`（GEO/AIO/LLMO）＝llmo／`/web-development/`（SEO/GEO対策のHP制作・参考価格帯）＝web-seisaku／`/ai-fit/`（生成AI導入支援 AI FIT・月1回のAI活用研修つき）＝dx-consul・ai-kenshu。aeo（トップのメニュー内コラムカテゴリのみ。サービスページに AEO 表記なし）／naisei-shien（ツールの「低コストで内製化」訴求）／gyomu-jidoka（Claude Code導入支援の一覧紹介文のみ）は reject。料金は GEO Hack の3プランを転記。社名・設立 2022年9月・横浜市は `/about/`
  - `--only` dry で 3社とも差分0。全社一括 dry は実施せず（LionAI 停止のため）
- 見送り: 一創（issoh.co.jp。AEO解説コラムはあるが、curl で 403「セキュリティ確認中」になり巡回できない）、ぞろ屋（トップ・サービス導線は SEO・AIO まで。AEO はコラム記事のみ）、コネクティッドワン（サイト作成ツール（ファネルビルダー）のSaaSで、制作会社のサービスページではない）、Coadex（検索結果では AIO 対策つきHP制作だが公式サイトに到達できず未確認）
- precheck ✅ 全項目OK → source `a3997e9` → deploy `0d6a4af`（ai-service-deploy）→ 本番 sitemap 100 URL・`/company/bamboo-h/` `/company/crevia-ts/` `/company/jinrai/` 200・AEO「企業19社」・Web制作「企業23社」を確認。GSC sitemap 送信（00:28Z・pending。前回取得分は 97）

### 2026-10-12
- GSC: 10/11 送信分の sitemap は 10/11 00:28Z に取得済み（submitted 100・errors 0・warnings 0）
- **株式会社サイシード・AIセキュリティ株式会社・株式会社ギックスを追加（84→87社・103ページ・AIガバナンス 18→19・データ基盤 22→23・チャットボット 24→25）**。薄い領域順（AIガバナンス18／AEO19／データ基盤22／Web制作23／チャットボット24）で選定
  - サイシード（candidates-held から再検討）: 見送り理由「根拠がフィードとお知らせだけ」は、製品サイト `saichat.jp/saichat/`（AIチャットボット sAI Chat）を根拠にして解消 → chatbot。ai-kaihatsu（RSSフィード）／gazo-onsei（フィード・技術ブログのインターン記事）／rag（お知らせ「人材事業の譲渡」。sAI Search は FAQ 検索）は reject。料金は `/saichat-price/` の3プランが「無料お見積り」で priceDisclosed=false。⚠️自動抽出の実績「支援実績 累計2,000社」は `services.sciseed.jp`＝新卒採用（人材）事業の数字（10/1 に譲渡済み）なので不採用、実績は `saichat.jp/case/`。社名・創業 2015年4月・中央区は `sciseed.jp/company/`
  - AIセキュリティ: 根拠 `/sixservice/quickairiskassessment`（社内で利用しているAIのリスクアセスメント）→ ai-governance。ai-kaihatsu（戦略コンサルの「PoCを通じたアライアンス」）／naisei-shien（セキュリティ・採用の内製化）／dx-consul（タレントプールの「AIコンサルタント」人材紹介）は reject。料金「基本料金 無料（先着10社限定）・詳細は別料金」、実績は同ページの CASE 01〜03。社名・設立 2021年9月・新宿区は `/company_n/overview`
  - ギックス: 根拠 `/service/`（System Innovation「分析基盤・データ基盤を整備・構築」＝data-kiban、AI wrapping の生成AI導入＝dx-consul、DIGITAL BOOST の「AI・デジタル組織の内製化」＝naisei-shien）。料金・実績はサービスページで確認できず未確認（顧客事例タグはプレスリリース一覧なので根拠にしない）。社名・設立 2012年12月12日・港区・東証グロースは `/company/`
  - `--only` dry で 3社とも差分0。全社一括 dry は実施せず
- precheck ✅ 全項目OK → source `3c09c4f` → deploy `36c5862`（ai-service-deploy）→ 本番 sitemap 103 URL（10/13 に記録を補記）

### 2026-10-13
- GSC: 10/12 送信分の sitemap は 10/12 00:52Z に取得済み（submitted 103・errors 0・warnings 0）
- **株式会社イーストクリエイティブ・secondz digital株式会社・株式会社bonを追加（87→90社・106ページ・AEO 19→22・LLMO 26→29・Web制作 23→25）**。薄い領域（AEO）狙い
  - イーストクリエイティブ: 根拠 `/llmo/`（「LLMO対策 / AEO対策」・Agent Server AI CMS）＝aeo・llmo／`/webdesign/`＝web-seisaku／`/training/`（生成AI利活用研修）＝ai-kenshu。dx-consul（研修対象者「DX推進担当者」）／gyomu-jidoka（研修の受講メリット「業務効率化」）は reject。料金はサービスページに記載なしで未確認、実績は `/production-record/`。社名・設立 昭和47年10月18日・中央区銀座は `/company/`
  - secondz digital: 根拠 `/agentsense`（「エンタープライズAEO・GEO・LLMO」の計測SaaS＋改善提案エージェント＋コンサル）＝aeo・llmo／`/service`（AI RevOps Consulting「戦略立案、AI開発、社内展開…一気通貫」「AIエージェントの実装・定着まで伴走支援」）＝dx-consul・ai-kaihatsu・ai-agent。gazo-onsei（メンバー紹介の前職経歴）は reject。料金は無料簡易診断＋有償診断（金額の掲載なし）で priceDisclosed=false。実績は `/service` の導入事例。社名・横浜市神奈川区は `/company`（設立日は掲載なし）
  - bon: 根拠 `aeolabo.boninc.co.jp/llmo-aeo-service`（「LLMO/AEO対策サービス」）＝aeo・llmo／`/service/`（公式サイト構築・採用サイト・LP制作）＝web-seisaku。dx-consul・naisei-shien（/service/ の「DX支援」はWeb広告・SNS・解析ツールの操作指導と、マーケ施策の内製化。AI・DXの導入支援ではない）は reject。料金は未確認、実績は `/work/`。社名・創業 2013年3月・大阪市中央区は `/company/`
  - `--only` dry で 3社とも差分0。全社一括 dry は実施せず
- 見送り: Onono Corporation（AEOコンサルはプレスリリース `/report/2026-05-08/` のみ。`/business` は日本製品の輸出事業でサービスページなし）、Uravation（`/aieo-daiko/` は LLMO/AIO/GEO 表記で AEO の明示なし。Web制作もなし）
- precheck ✅ 全項目OK → source `c98bc76` → deploy `3abf8af`（ai-service-deploy）→ 本番 sitemap 106 URL・`/company/east/` `/company/secondz/` `/company/boninc/` 200・AEO「企業22社」・Web制作「企業25社」を確認。GSC sitemap 送信（00:28Z・pending。前回取得分は 103）

### 2026-10-14
- GSC: 10/13 送信分の sitemap は 10/13 00:28Z に取得済み（submitted 106・errors 0・warnings 0）
- **Ridgelinez株式会社・クラスメソッド株式会社・株式会社DATAFLUCTを追加（90→93社・109ページ・AIガバナンス 19→20・データ基盤 23→26）**。薄い領域（AIガバナンス／データ基盤）狙い
  - Ridgelinez: 根拠 `/service/theme/governance-risk-compliance/ai-governance`（AIガバナンス/セキュリティ態勢の構築・定着支援）＝ai-governance／`/service/theme/data/`（「スケーラブルなデータ基盤の構築」構想・設計から構築まで）＝data-kiban／`/service/theme/ai-analytics/ai-strategy`（AI戦略の策定から実行・定着まで伴走）＝dx-consul／`/service/theme/ai-analytics/life-science`（「AI活用戦略の構想からAIエージェント開発・導入まで」）＝ai-agent。llmo（トップのプレス見出し）／gazo-onsei（事例見出し）／ai-kaihatsu（AI戦略のメニュー「POC実行支援」）／rag（メニュー名のみ）／gyomu-jidoka（業界ページの事例本文の RPA）は reject。料金は未確認。社名・設立 2020年1月15日は `/about/corporate/`
  - クラスメソッド: 根拠 `/services/data-analytics/`（データ基盤構築）＝data-kiban／`/services/ai/`（生成AI総合支援「コンサルから構築、定着まで」・AI適用診断）＝dx-consul・ai-kaihatsu／`/services/insource/`（内製化支援。AI駆動開発支援を含む）＝naisei-shien／`/services/generative-ai/ai-starter/`（RAGチャット（社内文書検索））＝rag／`/services/ai/claude-training/`＝ai-kenshu。chatbot・gyomu-jidoka（AIページの事例見出し）／gazo-onsei（トップの事例見出し）は reject。料金は AI-Starter の「月額 200,000 円〜（税別）・最低6ヶ月・初期費用別途」、実績「5,600社以上」は全社（AWS 等を含む）の数字と明記
  - DATAFLUCT: 根拠 `/ai-service/ai-platform/`（AIデータ基盤 Airlake）＝data-kiban／`/ai-service/ai-models/`（オーダーメイドのAIモデルを開発）＝ai-kaihatsu／`/ai-service/ai-agents/`＝ai-agent。gyomu-jidoka・dx-consul（ケーススタディ一覧の事例見出し）は reject。料金は未確認。社名は `/company/`
  - `--new` の直後は keep/reject が当たっていないので、`--only` dry の結果を service-facts.json に反映 → `--only` dry で 3社とも差分0。全社一括 dry は実施せず
- 見送り: サイバーセキュリティクラウド（「AIガバナンスアセスメントサービス」のサービスページを公式で特定できず。`/service/` の AI MONBAN はグループ会社のサービス掲載で、運営会社の確認が要る）、KPMG・PwC・デロイト（AIガバナンスのページURLが 404/403）
- precheck ✅ 全項目OK → source `2c0999b` → deploy `8be4aff`（ai-service-deploy）→ 本番 sitemap 109 URL・`/company/ridgelinez/` `/company/classmethod/` `/company/datafluct/` 200・AIガバナンス「企業20社」・データ基盤「企業26社」を確認。GSC sitemap 送信（00:29Z・pending。前回取得分は 106）

### 2026-10-15
- GSC: 10/14 送信分の sitemap は 10/14 00:29Z に取得済み（submitted 109・errors 0・warnings 0）
- **KPMGコンサルティング株式会社・プロティビティ合同会社を追加（93→95社・111ページ・AIガバナンス 20→22・データ基盤 26→27）**。10/14 に見送った大手のAIガバナンスを再挑戦
  - KPMGコンサルティング: officialUrl は `kpmg.com/jp/ja/about/kc.html`（KPMGジャパンのサイト内の法人ページ。社名もここで確認）。根拠 `/services/advisory/risk-consulting/digital-risk-management/ai-governance-support.html`（AIガバナンス構築・運用支援）＝ai-governance／同 `advanced-ai-datamanagement.html`（生成AIによるデータマネジメント高度化支援。DWH・分析基盤上で品質向上とメタデータ付与・カタログ化の仕組みを構築）＝data-kiban。dx-consul（法人ページの概要文と事例見出し）／ai-kaihatsu・gyomu-jidoka（事例 Case Study：UACJ）は reject。料金は未確認、実績は事例ページ `/insights/2026/08/case-uacj.html`
  - プロティビティ: officialUrl `protiviti.com/jp-jp/`。根拠 `/jp-jp/artificial-intelligence-services`（AIコンサルティングサービス。「信頼を築くAIガバナンス」AIガバナンスとAIリスク管理プロセス）＝ai-governance・dx-consul。gyomu-jidoka（担当者紹介の経歴の RPA）／data-kiban（提供価値の一節「AI戦略、ユースケース、データ基盤」）／ai-kaihatsu（量子コンピューティングの PoC）は reject。料金は未確認、実績は同ページの事例（SOX対応コスト60%削減 等）。社名「プロティビティ合同会社」・千代田区大手町は `/jp-jp/privacy-policy`（会社概要ページで社名を確認できなかったため）
  - `--new` 直後に `--only` dry の結果を service-facts.json に反映 → `--only` dry で 2社とも差分0。全社一括 dry は実施せず
- 見送り（再挑戦の結果）: サイバーセキュリティクラウド（AIガバナンスアセスメントサービスは今日もプレスリリースのみで公式のサービスページなし。`/service/` の AI MONBAN はグループ会社欄の掲載で運営はデータサイン系）、PwC（AIガバナンス・Responsible AI のページは今日も curl で 403）、デロイト トーマツ（`/services/consulting/services/ai-governance.html` は 200 で内容も十分だが、提供法人が合同会社デロイト トーマツ／有限責任監査法人トーマツ／リスクアドバイザリーのどれかをページで特定できず、社名を確定できない＝次の候補）
- precheck ✅ 全項目OK → source `9fc7688` → deploy `8c04751`（ai-service-deploy）→ 本番 sitemap 111 URL（CF 反映は push から約5分）・`/company/kpmg/` `/company/protiviti/` 200・AIガバナンス「企業22社」・データ基盤「企業27社」を確認。GSC sitemap 送信（00:35Z・pending。00:31Z に CF 反映前の 109 を取得済み）

### 2026-10-16
- GSC: 10/15 送信分の sitemap は 10/15 01:13Z に取得済み（submitted 111・errors 0・warnings 0）。URL検査で `/company/kpmg/` `/company/protiviti/` `/company/ridgelinez/` `/company/classmethod/` は全て「Submitted and indexed」。URL数は変わらないので再送信なし
- **MBSD に ai-kenshu を追加（生成AI研修 28→29社・95社/111p のまま）**: 根拠 `mbsd.jp/solutions/ai/ai_education/`（AIセキュリティ教育＝セキュアAI eラーニング・ハンズオン・AIエージェントセキュリティハンズオン。LLMセキュリティ・プロンプトインジェクションを含む）。料金は詳細リンク先 jpsec.ai（© ChillStack/MBSD の共同運営）の 5万/15万円/人・60万円/名（税別）を facts に。`--only` dry 差分0。デロイトは `ai-governance.html` の担当者が合同会社デロイト トーマツ／監査法人トーマツ／サイバー合同会社に分かれ、今日も提供法人を特定できず見送り
- precheck ✅ 全項目OK → source `e2eca9e` → deploy `eea629b` → 本番 生成AI研修「企業29社」・`/company/mbsd/` 200・sitemap 111 を確認

### 2026-10-16（夜）全文言のビジネス文書化（MediaXAI 指示・writing-standards.md §8）
- 全ページ・全部品（h1/見出し・本文・注記・表見出し・カード・フッター・meta title/description・領域の説明文・OG画像・opendata の note）を「当サイトでは〜しています」型に統一。旧表現「1社ずつ見て比べる」「まず結論」「この調査でわかったこと／わからないこと」「あれは広告」「本業」「ふるい」「順位づけ」「推定値では埋めません」等は out/ で 0 件
- 用語: 会社→企業（表見出し・h2・領域の説明文）。title は「AI開発・LLMO対策の発注先を公式サイトの情報で比較」（キーワード維持）
- 機械的な崩れの修正: 領域を判定できなかった企業（アムール）の meta description が「掲げているのはです。」になっていた → 専用文。同ページの空の「領域判定の根拠」表・「同じ領域」見出しは領域0件のとき出さない。会社ページの「料金は<公開されている>状態です」型の文を、値ごとに文として組み立てる `status()` に変更
- 手書きの priceNote 5件（LIG・Our AI面接・Advanced AI Partners・secondz・クラスメソッド）の「確認できていない／根拠にしない／確認できず」を です・ます に。**service-facts.json と category-keep.json の facts を同じ文に揃えた**（keep が `--rescore` で上書きするため片方だけ直すと戻る）。自動抽出の引用断片（「価格が異なるため、 お気軽にお問い合わせ」等）は出典の文言なので未変更
- OG 画像を新文言で再生成し `v=20261016` に更新
- precheck ✅ 全項目OK → source `6a334ea` → deploy `837186a` → 本番でトップ新文言・/category/ai-governance/・/company/mbsd/・/company/amour-inc/・/data/ 200・sitemap 111・新OG（157,046B）を確認

### 2026-10-17（朝）
- **GSC 表示半減（10/1〜7 749 → 10/8〜14 347）の切り分け: サイト側の事故なし**。減少 402 のうち 392 が単一クエリ「llmo対策コンサルバクリ株式会社」×`/company/bakuri/`（PC・掲載順位 10.6→10.9 で不変・クリック0）。このクエリは 9/30 から 1日 43〜100 表示が続き 10/9 に 19、10/10 に 5、以降0＝外部の検索需要（順位チェック等の機械的な検索とみられる）が止まっただけ。バクリを除くと 246 → 249 で横ばい。本番の robots・sitemap 111・canonical・noindex なし・主要ページ200・JSON-LD（Organization/BreadcrumbList）を確認
- 期限切れ情報の点検: out/ と deploy の全114ページで、月表記つきタイトル（【2026年◯月】等）・キャンペーン・募集・開催日の記載なし。期限つき表現は AIセキュリティの「無料（先着10社限定）」1件のみで、公式 `aisecurity.co.jp/sixservice/quickairiskassessment/` で 10/17 時点も同じ記載を確認 → 変更なし・デプロイなし
- 気づき: 下層ページ（category・company・data）の `og:url` がすべてトップ（`https://to-x-ai.com/`）になっている（canonical は正しい）
- **og:url を各ページの canonical と同値に修正（coordinator 指示）**: layout の `openGraph.url` 固定値（トップ）を全ページが継承していた。`lib/seo.tsx` に `ogFor(url)` を新設し、トップ・data・category・company の各ページで canonical と同じ式を渡す（Next はページの openGraph が layout のものを丸ごと置き換えるので、画像・siteName も ogFor 内で入れる）。og:title・og:description は元からページ別。og:url≠canonical: 110 → 0（111ページ中）

### 2026-10-18（朝）
- **GSC 表示半減（10/2〜8 749 → 10/9〜15 310）の切り分け: サイト側の事故なし**（10/17 の結論と同じ原因）。減少 439 のうち 471（ページ別）が `/company/bakuri/`（508→37・掲載順位 10.6→10.5 で不変）、クエリでは「llmo対策コンサルバクリ株式会社」487→24。バクリを除くと 241→273 で増加。日別のバクリ除外値: 10/12〜15 は 55・38・49・52。10/16 31・10/17 12 は速報値（dataState=all）なので 10/20 頃に再確認（10/16 夜の全文言変更の影響を見る）
- 本番点検: robots Allow・sitemap 111（deploy と一致）・sitemap 全111URLが 200／noindex 0／canonical 不一致 0・og:url ページ別
- **バクリの内容改善（公式 `/service/ai-countermeasures_llmo-consulting/` を 10/18 に確認）**: 料金 「費用目安 月額 30万円」→ 公式表記「費用目安 月額 30万円〜 / 契約期間 3ヶ月〜」（〜 が抜けて固定額に読めていた）。LLMO対策の根拠URLをトップ → 同サービスページ（ページ名「AIO対策/LLMOコンサルティング」）。service-facts.json と category-keep.json（keep・facts）の両方に書いた。`--only バクリ` dry 差分0
- 判断待ち（件数が変わるので未変更）: バクリの rag の根拠が AIO Lab のコラム `/aio-lab/gemini-seo/`（RAG はGoogleの仕組みの解説で、サービスではない）／aeo の根拠ページ（LLMOコンサル）に「AEO」の語がない（「AI検索最適化」のみ）
- precheck ✅ 全項目OK → source `2865ec8` → deploy `c4bf8ba` → 本番 `/company/bakuri/` 新表記2・旧表記0・sitemap 111・opendata CSV 反映を確認

### 2026-10-19（朝）
- **GSC 再確認（07:00 点検の 693→299 と同じ指標＝日付合計・final、10/3〜9 vs 10/10〜16）**: 全体 693→299。`/company/bakuri/` 450→27（掲載順位 10.7→10.1）、クエリ「バクリ」436→26。**バクリを除くと 243→272（+12%）で減っていない**（10/18 の 241→273 と同じ傾向）。10/17 48・10/18 16 は速報値（all）のみ
- **株式会社Ridge-iを追加（95→96社・112ページ・画像・音声認識AI 24→25・データ基盤 27→28）**。薄い領域（画像・音声認識AI）狙い
  - 根拠 `/business/consulting/`（AI活用コンサルティング・AI開発サービス。外観検査AI「Ridge Inspection」等、AIモデル開発からシステム統合まで）＝ai-kaihatsu／`/business/generative/`（生成AI活用に向けたDX戦略の構築から設計・開発まで）＝dx-consul／`/business/satellite/`（人工衛星データAI解析サービス。衛星画像解析・物体検出、衛星データ解析を自動化するAIエージェント「Zeus」）＝gazo-onsei・ai-agent／`/business/data/`（データ基盤構築）＝data-kiban。rag（`/business` のAIラインナップ見出し「LLM・RAG・AIエージェント」のみ。本文は目的特化型LLMの開発・チューニング）は reject
  - 料金はサービスページに記載なしで未確認、実績は `/business/consulting/` の開発事例。社名・設立 2016年7月29日・千代田区大手町・東証グロース（5572）はトップの会社概要
  - `--new` 直後に `--only` dry の結果を service-facts.json に反映 → `--only` dry で差分0。全社一括 dry は実施せず
  - バクリの rag・aeo（判断待ち）は未変更

### 2026-10-20（朝）
- **GSC 再確認（日付合計・ページ別でバクリ `/company/bakuri/` を除外）**: 確定値（final）は 10/17 まで。10/16 31・10/17 38（final）・10/18 34（速報・all）・10/19 22（速報・途中）。3日合計 10/16〜18 **103** は 10/13〜15 の 140 より −26% だが、10/10〜12 の 102 と同水準。10/13〜15 は `/company/aaip/` 17（10/13〜15 だけ 5・4・8）など一時的な山。週合計（バクリ除外）は 10/3〜9 245 → 10/10〜16 273。10/16 夜の文言変更・10/17 og:url 修正の後に下がり続ける形ではない。10/18 の final が出たら再確認
  - バクリは別クエリ「aio対策llmoバクリ株式会社」で再増加（10/13〜15 6 → 10/16〜18 26）
- **株式会社ラックを追加（96→97社・113ページ・AIガバナンス 22→23・RAG 30→31・AI開発 48→49）**。薄い領域（AIガバナンス）狙い
  - 根拠 `/consulting/ai_guideline_rules.html`（生成AI利用・開発ガイドライン策定支援）＝ai-governance／`/system/ai.html`（生成AI活用支援サービス。生成AIをアプリケーションに組み込む・プロトタイプ開発からリリースまで）＝ai-kaihatsu／`/system/ai_sales_document_search.html`（生成AI 営業ドキュメント検索。社内資料を生成AIで検索、顧客のクラウド環境にカスタムメイドで構築）＝rag。ai-agent（LAC WATCH のコラム）は reject。dx-consul は付けていない（ai.html は開発の支援）
  - 料金は各ページ「個別にお見積り」→ priceDisclosed false（facts に登録）。実績は `/system/ai.html` の関連事例（ディップ・横浜銀行/東日本銀行）。社名・設立 2007年10月1日・千代田区平河町は `/corporate/outline.html`
  - 他に見た候補ページ: `/consulting/ai_risk_consulting.html`（生成AI活用システム リスク診断）・`/system/agent-365.html`（Microsoft Agent 365 の導入・統制支援。エージェント開発ではないため ai-agent にしない）
  - `--new` → keep/reject/facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず
- precheck ✅ 全項目OK → source `c5e960f` → deploy `7d6e7ea` → 本番（push から約10分で反映）`/company/lac/` 200・sitemap 113（ローカルと一致）・AIガバナンス「企業23社」・RAG「企業31社」・AI開発「企業49社」、旧値（22社/30社）0件。GSC sitemap 送信（00:29Z・pending。前回取得分は 112）

### 2026-10-21（朝）
- **GSC 再確認（確定値 final は 10/18 まで。日付合計からクエリ「llmo対策コンサルバクリ株式会社」の表示を引いた値）: 横ばい〜増加で確定**。週合計 10/5〜11 **257** → 10/12〜18 **339**（+32%）。日別 10/12〜18 は 55・39・51・60・41・48・45（10/11 以降このクエリは0）。ページ別で `/company/bakuri/` を除いても 242 → 297。3日合計（ページ除外）10/10〜12 102・10/13〜15 139・10/16〜18 103 で、10/20 の速報値の結論と同じ。10/16 夜の文言変更・10/17 og:url 修正の後に下がり続ける形ではない。バクリの別クエリ（「aio対策llmoバクリ株式会社」等）は 10/15〜18 に 1日 8〜11。速報（all）は 10/19 43・10/20 18（途中）
- **EYストラテジー・アンド・コンサルティング株式会社を追加（97→98社・114ページ・AIガバナンス 23→24・データ基盤 28→29・DXコンサル 61→62）**。薄い領域（AIガバナンス）狙い。デロイトで止まった「提供法人の特定」は、ページの「チーム」欄が同社の人だけのページに限ることで解決
  - officialUrl は `ey.com/ja_jp/about-us/ey-strategy-and-consulting`（社名・所在地 千代田区有楽町・資本金 4億5千万円・人員数 4,429名（2026年5月1日現在）を確認）。slug は `ey`
  - 根拠 `/services/consulting/ai-governance-services`（AIガバナンス態勢構築支援。生成AI利活用ガイドラインの整備、AI開発・運用のためのガバナンス。チームは同社リスク・コンサルティング パートナーのみ）＝ai-governance／`/services/consulting/artificial-intelligence-consulting-services`（AIコンサルティングサービス。AIの導入・拡張の要件定義から伴走。チームは同社 AI&データ）＝dx-consul／`/services/consulting/data-analytics-modernization`（AI&データ。「変化に強いデータ基盤の実装まで幅広く支援」。チームは全員同社）＝data-kiban
  - 自動判定の根拠は差し替え: ai-governance・dx-consul は `/services/ai`（EY新日本の人も載るハブページ）、data-kiban は `/services/consulting/technology-solution-delivery`（SAP等の ERP 導入支援でデータ基盤ではない）だった
  - 料金はサービスページに記載なしで未確認（priceDisclosed null）。実績は EYの事例 `/insights/consulting/practical-case-studies-of-ai-ready-data-preparation`（味の素のAIガバナンス・AI-Readyなデータ整備。プロジェクト担当は同社リスク・コンサルティング）
  - `--new` → keep・facts 登録 → `--only` dry 差分0。全社一括 dry は実施せず。バクリの rag・aeo（判断待ち）は未変更
- precheck ✅ 全項目OK → source `26e3974` → deploy `5b4e679` → 本番（push から約7分で反映）`/company/ey/` 200・sitemap 114（ローカルと一致）・AIガバナンス「企業24社」・データ基盤「企業29社」・DXコンサル「企業62社」、旧値（23/28/61社）0件・トップ 98社。GSC sitemap 送信（00:28Z・pending。前回取得分は 113）

### 2026-10-22（朝）
- **合同会社デロイト トーマツを追加（98→99社・115ページ・データ基盤 29→30・DXコンサル 62→63・AI開発 49→50）**。10/15・10/16 に「提供法人を特定できない」で止まった件を、EY と同じ基準（ページの担当者欄が同社の人だけのサービスページに限る）で再確認
  - officialUrl・社名は `deloitte.com/jp/ja/about/group/deloitte-tohmatsu-llc.html`（法人名 合同会社デロイト トーマツ／Deloitte Tohmatsu LLC・発足 2025年12月・人員数 約12,000名（子会社含む）・千代田区丸の内）。slug は `deloitte`
  - 根拠 `/services/consulting/services/artificial-intelligence-and-data.html`（AI Strategy「AI戦略の策定」＝dx-consul、Analytics & Data Modernization「クラウドプラットフォームやビッグデータアーキテクチャを活用して、アナリティクスとデータのモダナイゼーションを支援」＝data-kiban。担当者10名全員が同社）／`/services/consulting/services/ai-factory.html`（AI Factory as a Service。PoC から本番環境での開発・業務適用、クイック基盤構築＝ai-kaihatsu。担当者2名とも同社）
  - reject: ai-governance（`ai-governance.html` は今日も担当者が同社・有限責任監査法人トーマツ・デロイト トーマツ サイバー合同会社の3法人。`iso42001.html` も監査法人とサイバー）／ai-agent（自動判定の根拠が監査・保証業務の内部監査ページのニュース見出し）／chatbot（トップページ）
  - 料金・実績はサービスページで確認できず未確認（自動抽出の実績 `our-thinking.html` は記事一覧なので採らない）。`--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず
  - 判断待ち: AI&Data ページの「Trustworthy AI」（AIガバナンスおよびリスクコントロールの方法論）は担当者が同社のみのページにあるが、詳細リンク先は3法人の `ai-governance.html`。これで ai-governance を付けるかは未決（今回は付けていない）
- **「新規企業に company-facts が入らない」の原因**: `data/company-facts.json` は 9/5 の初回コミット以降一度も更新されておらず 8社のみ（99社中 91社が未登録＝会社ページの設立・従業員数・代表者欄と JSON-LD の foundingDate が出ない）。(1) 会社を足す手順（このファイル冒頭）に `fetch-company-facts.py` が入っていない (2) 同スクリプトに `--new` が無く、回すと全社を巡回し直してファイルを丸ごと書き換える (3) 抽出はラベル完全一致（設立/資本金/従業員数/所在地/上場/代表者）で3項目以上が条件・候補URLは12本まで。`--one` で試すと Ridge-i は取得できたが、ラック（`/corporate/outline.html` に届かない）とデロイト（「発足年月」「人員数」表記・法人ページが officialUrl）は取得0。各社の会社情報は作業ログに手で確認した値があるが、データには入っていない。ほか `lib/seo.tsx` の companyLd が `description` に代表者名を入れている

### 2026-10-22（午後）記事コーナー新設・セキュリティ記事4本（MediaXAI 依頼「情報漏洩・脆弱性対応・PHP緊急脆弱性・Next.js・あるべき姿を記事化」・tomomi-2 指揮）
- **記事コーナー `/articles/`**: `content/articles/<slug>.md`（前付け title/description/published/updated/related/sources。`sources:` は「- タイトル | URL」行。**sources が無いとビルドを止める**）→ `lib/articles.ts`（marked）→ `app/articles/page.tsx`・`[slug]/page.tsx`（Article＋BreadcrumbList。出典・関連領域・ほかの記事を自動で出す。本文 H1 は書かない）。sitemap は記事ごとに updated（無ければ published）を lastmod。`draft: true` は出さない。ヘッダーに「記事」
- 原稿: ②PHP2Shell・③脆弱性対応の手順＝saburo-2、④Next.js と静的サイト・⑤AI時代のセキュリティ＝jiro-2。変換は `~/.openclaw/workspace/to-x-ai-articles/build-0205.py`・`build-0405.py`（原稿→前付け変換＋事実確認の修正を置換で適用）。①情報漏洩ニュースまとめ＝taro-2 待ち
- 事実確認（サブエージェントで全出典を照合・約125件一致）で直したこと: 「公開前の攻撃の試み」は Amazon のみ／発見者は Wiz を含む複数／修正版公開時刻（23時）は予定として表記／memory_limit=-1 の緩和策を追加／CISA は「オフラインにすべき」・IPA は判断として区別／Next.js 55182 は関連脆弱性を含む最新修正版を React 告知で確認するよう追記／OWASP「確実に防げるか不明」はプロンプトインジェクションに限定
- precheck ✅（description 160字超の2本を短縮）→ source d3ff836 → deploy 4226cf6 → 本番 sitemap 120・記事5URL 200 確認。GSC sitemap 送信 204・Indexing API 5/5 200

### 2026-10-23（朝）
- **株式会社課題解決プラットフォームを追加（99→100社・123ページ・LLMO 29→30・生成AI研修 29→30・業務自動化 25→26・チャットボット 25→26・RAG 31→32・内製化 34→35・AI開発 50→51）**。AEO（22社・最も薄い）の候補を探す中で見つけた会社。AEO は付けていない
  - officialUrl `0120.co.jp`（slug `0120`）。根拠 `/aio/`（AI検索対策（LLMO・AIO））＝llmo／`/ai-development/`（AI受託開発・業務自動化。社内ナレッジAI（RAG）・チャットボット・業務の自動化ツール、AI開発顧問の「社内メンバーの内製化支援」）＝ai-kaihatsu・rag・chatbot・gyomu-jidoka・naisei-shien／`/ai-training/`（法人向けAI研修・生成AI研修）＝ai-kenshu
  - reject: aeo（/aio/ で「呼び名はLLMO・AIO・GEO・AEOなどに分かれ」と類義語の列挙のみ＝Faber と同じ扱い）／web-seisaku（自社実証事例の「外部のWeb制作会社には頼らず」）／ai-governance（研修FAQのAIリスク管理講習）／dx-consul（トップページ。FAQ では導入支援は研修と開発で行うと説明）
  - 料金は公開（/aio/ スタンダード月30万・プレミアム月50万（税抜・初期15万〜・最低6ヶ月）、AI開発 30万〜/80万〜、研修 15万/人〜）を facts に。実績は /ai-development/ FAQ「お客様の導入事例は公開していません。公開している実績は、当社サイトでの実証」→ casesDisclosed false。社名・設立 2023年7月4日・西東京市は `/company/`（company-facts は判断待ちのため未登録）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず
- precheck ✅ 全項目OK → source `87a0faa` → deploy `d99bebf`

### 2026-10-24（朝）
- **株式会社AliveCastを追加（100→101社・124ページ・AEO 22→23・Web制作 25→26）**。AEO（最も薄い領域）狙い。福岡市博多区のホームページ制作会社
  - officialUrl `alivecast.co.jp`（slug `alivecast`）。根拠 `aeo-service.alivecast.co.jp/`（「福岡のAI検索最適化（AEO対策）サービス」。構造化データ・AIクローラー設定・E-E-A-T・FAQPage 等の実装と、ChatGPT・Gemini・Perplexity・Google AI Overview の引用測定）＝aeo／`/page/renewal.html`（ホームページリニューアル。標準単価に「AEO対策フルパッケージ 28万円」を含む）＝web-seisaku
  - reject: llmo（「AI検索最適化」は AEO の言い換えとしてのみ。LLMO の語はコラム見出しのみ＝Advanced AI Partners と同じ扱い）／ai-kenshu（AEOページの実測表の質問例「AI研修・セミナーはどこが良い？」）／ai-kaihatsu（llms.txt 解説コラム）
  - 料金は公開（AEO 無料診断・実装 10万円〜・月額 3万/10万/25万円〜（税別・目安）、リニューアル 10ページ規模 160万〜250万円）を facts に。実績は `/works`（件数の明記なし）。社名・設立 2005年8月17日・資本金 500万円は `/page/company.html`（company-facts は判断待ちのため未登録）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず
  - ⚠️ `fetch-service-facts.py --help` は引数を解釈せず**全社巡回の main() が走る**（今日誤って起動し、ファイル書き込み前に停止。データ変更なし）
- precheck ✅ 全項目OK → source `5d93260` → deploy `8802105`

### 2026-10-25（朝）
- **株式会社フューチャースタンダードを追加（101→102社・128ページ・画像・音声認識AI 25→26・AIエージェント開発 37→38・AI開発 51→52）**。薄い領域（画像・音声認識AI。AEO 23・AIガバナンス 24 の次）狙い。台東区の映像解析AI（SCORER）の会社
  - officialUrl `futurestandard.co.jp`（slug `futurestandard`）。根拠 `/business/ai/solutions`（映像解析AIソリューション・画像認識システム一覧。ナンバープレート認識・顔認証・転倒検知など27の解析技術）＝gazo-onsei／`/business/public`（公共向け映像AI事業。「映像AIモデルの開発・提供」、提供領域にAIアプリケーション開発・生成AI・LLM）＝ai-kaihatsu／`/business/ai/products/smartrounds`（防犯カメラAIエージェント Smart Rounds。プロンプトで解析条件を設定、導入設定まで同社）＝ai-agent（Ridge-i の Zeus と同じ扱い）
  - reject: dx-consul（自動判定の根拠がトップページ。Craftive `/business/ai/craftive` は生成AIを使ったシステム受託開発でコンサルではない）
  - 料金は公開（Smart Rounds 標準パッケージ 660万円（税込・カメラ40台構成例・年次 33万円）、交通量調査AIカメラ おまかせパック 55万円/台（税込・延べ2日間・関東））を facts に。受託開発の料金は未確認と明記。実績は `/cases`（件数の明記なし）。社名・設立 2014年3月4日・資本金 3,000万円・台東区台東は `/company`（company-facts は判断待ちのため未登録）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず
- precheck ✅ 全項目OK → source `de1ee3d` → deploy `285892a` → 本番（push から約10分で反映）`/company/futurestandard/` 200・sitemap 128（ローカルと一致・新URL掲載）・画像・音声認識AI「企業26社」

### 2026-10-26（朝）
- **株式会社サイバーセキュリティクラウドを追加（102→103社・129ページ・AIガバナンス 24→25）**。薄い領域（AIガバナンス。AEO 23 の次）狙い。品川区のWebセキュリティ（WAF・脆弱性診断）の会社
  - officialUrl `cscloud.co.jp`（slug `cscloud`）。根拠 `/ai-governance-assessment/`（AIガバナンスアセスメントサービス。社内のAI利用実態を調査し、セキュリティ・ガバナンス上のリスクを評価するコンサルティング。成果物は AI資産台帳・リスクヒートマップ・改善ロードマップ、標準期間 6〜8週間）＝ai-governance。専業（1領域）
  - reject: dx-consul（根拠が `/service/` の自社製品一覧）／web-seisaku（根拠が `/partner/` の販売パートナー募集でパートナー候補に「Web制作会社」）
  - ⚠️ `/service/` に載っている「AI MONBAN」（`ai-monban.com`・法人向けAIガバナンス基盤）は**提供元が株式会社DataSign**（同サイトのフッター・FAQ）なので根拠・料金に使っていない。「AI Optimeter」（`ai-optimeter.com`）は GEO 向けのアクセス解析ツールで AEO の明示なし＝aeo は付けていない
  - 料金はアセスメントページに記載なし→ priceDisclosed null（「契約・見積の条件に応じて定める」の記載を priceNote に）。実績は同ページ「GRC領域の専門コンサルティングチーム 200社以上の企業支援実績」を、AIガバナンスに限った件数ではないと明記して casesCount に。社名・設立 2010年8月・品川区上大崎は `/about/company/`（company-facts は判断待ちのため未登録）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず。バクリの rag・aeo・デロイト ai-governance（判断待ち）は未変更
- precheck ✅ 全項目OK → source `df84203` → deploy `4faab75`

### 2026-10-27（朝）
- **クーミル株式会社を追加（103→104社・133ページ・Web制作 26→27・LLMO 30→31）**。AEO／Web制作狙い。新宿区のホームページ制作会社。AEO は付けていない
  - officialUrl `coomil.co.jp`（slug `coomil`）。根拠 `/service/llmo/`（LLMO・AIO対策コンサルティング。AI回答での言及・引用状況の調査、構造化データ等の基盤整備、運用代行）＝llmo／`/service/corporate-website/`（コーポレートサイト制作・企業サイト制作）＝web-seisaku。ほかに `/service/aio-website/`（AI検索（LLMO対策/AIO対策）に強いホームページ制作・50万/100万/200万円〜）もある
  - reject: aeo（自動判定は /service/llmo/ の「AI回答」の一語。サービスページ・一覧・会社概要に AEO 表記なし＝仁頼と同じ扱い）／dx-consul（LLMO・AIO対策の定義文の「生成AIを活用した検索」）／naisei-shien（/service/wordpress/ の「Web運用の内製化・自走化」）
  - 料金は公開（LLMO 診断15万・基盤整備30万・運用代行20万円〜、コーポレートサイト 70万/150万/300万円〜。いずれも「費用は一例」）を facts に。実績はトップ「対応実績は 800社以上」を Web制作・SEO 全体の数字と明記。社名・設立 2021年7月・資本金 500万円・新宿区西新宿は `/company/`（company-facts は判断待ちのため未登録）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず（夜間）
- 見送り: デジタルベリー（`aio-taisaku.com`。トップの本文が短く今回は未精査＝次の AEO 候補）

### 2026-10-28（朝）
- **株式会社アドカルを追加（104→105社・137ページ・AEO 23→24・LLMO 31→32・DXコンサル 63→64・AI開発 52→53・AIエージェント開発 38→39・業務自動化 26→27・生成AI研修 30→31）**。AEO（最も薄い領域）狙い。千代田区紀尾井町の生成AI・LLMO・マーケティング支援の会社。候補は比較記事の掲載社名から拾い、公式サイトだけで確認した
  - officialUrl `adcal-inc.com`（slug `adcal-inc`）。サービスページは別サブドメイン `genai.adcal-inc.com`（自動巡回は届かないので keep で指定）。根拠 `/llmo`（「LLMOコンサルティング（GEO/AIO/AEO/AI検索対策）」＝サービス名に AEO を明示。CREVIA と同じ扱い）＝aeo・llmo／`/`（生成AIコンサルティング・開発サービス）＝dx-consul・ai-kaihatsu／`/n8n`（n8n によるAIエージェント開発・業務の自動化）＝ai-agent・gyomu-jidoka／`/genai-training`（生成AI研修）＝ai-kenshu
  - reject: naisei-shien（`/inhouse-genai` は広告運用・SEOのデジタルマーケティング内製化＝bon・クーミルと同じ扱い）／web-seisaku（根拠が llms.txt）。chatbot は生成AIコンサルのソリューション例「社内Q&Aのチャットボット作成」のみで付けていない
  - 料金は公開（LLMO診断 20万円・継続 月20万円〜（税別）、研修 1名40万円（税抜・最低10名）、生成AI顧問 月5万/10万/30万円（税抜）、開発は都度見積もり）を facts に。実績は `/llmo` の事例（件数の明記なし）。社名・設立 2023年12月14日・親会社 株式会社ライダース・パブリシティは `/company-information/`（company-facts は判断待ちのため未登録）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず
- 見送り: デジタルベリー（`aio-taisaku.com`。AIO対策のみで AEO の表記なし）、猫の手（`neko-te.co.jp`。サービスページに AEO の表記なし。AEO は外部メディア（ecnomikata.com）掲載のレポートのみ）、Stock Value（AEO はトップのコラム見出しのみ。サービスは GEO/LLMO）
- precheck ✅ 全項目OK → source `cf13f9b` → deploy `e0e6264`（CF 反映が20分止まったため空コミット `a4498d1` で再ビルド、その後約3分で反映）→ 本番 `/company/adcal-inc/` 200・sitemap 137（ローカルと一致・新URL掲載）・トップ 105社・AEO「企業24社」・LLMO「企業32社」ほか7領域の新件数を確認

### 2026-10-29（朝）
- **and media株式会社を追加（105→106社・140ページ・AEO 24→25・LLMO 32→33）**。AEO（最も薄い領域）狙い。渋谷区恵比寿西の BtoB 向け SEO・AEO（AIO）支援会社。候補は比較記事（funnel-ai・it-trend 等）の掲載社名から拾い、公式サイトだけで確認した
  - officialUrl `andmedia.co.jp`（slug `andmedia`）。根拠 `/aeo/`（「AEO（AIO）対策」サービス「and AEO」。AIでの推薦状況の分析、比較記事・プレスリリース・構造化データ・エンティティページ整理、AI推薦ログの監視）＝aeo・llmo（サービス名に AIO を明示。料金表 `/price` にも「LLMO（AIO）」メニューあり）
  - reject: web-seisaku（根拠がトップ。`/owned-lead/` は SEO のオウンドメディア運用、料金表の「ホームページ制作」は「その他のご相談」の要問い合わせのみ）／dx-consul（トップ）／data-kiban（`/price` の「データ分析基盤構築」は GA4・Looker Studio の SEO 計測環境）／naisei-shien（`/ai-in-house-seo/` は SEO 記事制作の内製化＝bon・クーミル・アドカルと同じ扱い）／chatbot（根拠が `/feed/`）
  - 料金は公開（`/aeo/`：サポート費用 月額10万円＋施策費用 AEO（AIO）設計 10万円・構造化マークアップ実装 10万円ほか。税込・税別の記載なし）を facts に。実績は `/company/` の「累計支援実績 150社」を SEO 全体の数字と明記。社名・設立 2019年4月15日・代表 鳥越 凌・渋谷区恵比寿西2-8-4 は `/company/`（company-facts は判断待ちのため未登録）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず
- 見送り: Onono Corporation（`ononocorp.com`。AEO コンサルの記載が `/report/2026-05-08/`（お知らせ記事）のみでサービスページなし）、GMO NIKKO・ファーストイノベーション・ピースカンパニー・ウィルゲート・サクラサクマーケティング・NEXER・TierGEO・AIO総合研究所（調べたページに AEO 表記なし）
- precheck ✅ 全項目OK → source `5812e4e` → deploy `3c1684c7` → 本番（push から約18分で反映・空コミット不要）`/company/andmedia/` 200・sitemap 140（ローカルと一致・新URL掲載）・トップ 106社・AEO「企業25社」・LLMO「企業33社」。GSC sitemap 再送信 09:41（isPending）

### 2026-10-30（朝）
- **株式会社Coziesを追加（106→107社・144ページ・AEO 25→26・LLMO 33→34・Web制作 27→28）**。AEO（最も薄い領域）狙い。文京区湯島のデジタルマーケティング会社。候補は比較記事（stockvalue・techsuite 等）と検索結果の社名から拾い、公式サイトだけで確認した
  - officialUrl `cozies.jp`（slug `cozies`）。根拠 `/service/marketing/geo`（「LLMOコンサルティング(GEO/AEO/AIO/AI検索対策)」＝サービス名に AEO を明示。ページ内で AEO を「回答の出典に入る（ChatGPT検索 / Perplexity / AI Overview）」と LLMO と分けて定義。アドカル・CREVIA と同じ扱い）＝aeo・llmo／`/service/ax/framer`（Framerウェブ制作支援「AI時代のノーコードWeb制作ツール」「AX × Framer」）＝web-seisaku（クーミルの corporate-website と同じ扱い）。どちらも `/service` のサービス一覧からリンクあり
  - reject: gyomu-jidoka（根拠がトップ。メニュー「AI導入・業務自動化」のリンク先は `/clickup`＝タスク管理SaaS ClickUp の導入・活用支援）／naisei-shien（`/service/marketing/ads` 広告運用代行の比較表「内製化も視野に入れられる」）
  - 料金は LLMO コンサルのページに記載なし → priceDisclosed null（自動抽出の「月額20万円」は広告運用代行ページの値なので採らない）。実績は `/case`（3事例・広告運用/オウンドメディア。件数の明記なし）。社名・設立 2020年9月23日・文京区湯島2-2-1・代表 大野 真由美は `/about`（company-facts は判断待ちのため未登録）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず
- 次の AEO 候補: 株式会社Oz link（`ozlink.co.jp/aeo-lp/`「AIO/AEO対策コンサルティング」。AEO 専用LPで料金は個別見積もり。ただしトップ・`/service/` からのリンクなし＝独立LP。京都市中京区）
- 見送り: デジタルアイデンティティ（`/service/seo/llmo/`）・メディアグロース（`/llmo-service/`）・センタード（`/service/llmo/`）・グラッドキューブ（トップ）＝いずれも AEO 表記なし
- precheck ✅ 全項目OK → source `23b4f7f` → deploy `db583469`（news-20261030-08 は本文差分なし・ビルドハッシュのみ）→ 本番（push から約8分で反映・空コミット不要）`/company/cozies/` 200・sitemap 144（ローカルと一致・新URL掲載）・トップ 107社・AEO「企業26社」・LLMO「企業34社」・Web制作「企業28社」（旧値 25/33/27社 0件）・news-20261030-08 200。GSC sitemap 再送信 09:31（isPending）

### 2026-10-31（朝）
- **株式会社LiKGを追加（107→108社・148ページ・AEO 26→27・LLMO 34→35・Web制作 28→29）**。AEO（最も薄い領域）狙い。渋谷区恵比寿西のデジタルマーケティング・Web制作会社。候補はバクリの比較記事（`/aio-lab/2026-llmo/`）の掲載社名から拾い、公式サイトだけで確認した
  - officialUrl `likg.co.jp`（slug `likg`）。根拠 `/service/llmo-consulting/`（「LLMOコンサルティング（GEO・AIO・AEO / AI検索対策）」＝サービス名に AEO を明示。アドカル・Cozies と同じ扱い）＝aeo・llmo／`/service/website-production/`（Webサイト制作）＝web-seisaku。どちらも `/service` のサービス一覧からリンクあり
  - reject: rag（LLMOページで AI検索の仕組みを説明した一節）／data-kiban（CRM・ナーチャリング支援の紹介文「営業とマーケをつなぐデータ基盤構築」）／gyomu-jidoka（SEO事例のコラムテーマ）／naisei-shien（`/service/media-management/` のお悩み例「ライターチームを内製化」）
  - 料金は公開（LLMO診断 10万円〜・LLMO×SEO コンサル 30万円〜・EEAT強化記事 5万円/記事（税別・調査費用別途）、Webサイト制作 30万/120万/200万円〜（税表記なし））を facts に。実績は `/performance`（件数の明記なし）。社名・設立 2023年1月・資本金 100万円・代表 近藤 光生・渋谷区恵比寿西2-4-8 はトップの会社概要（company-facts は判断待ちのため未登録）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず
- 見送り（同じ比較記事の掲載社・調べたページに AEO 表記なし）: ブルースクレイ・ジャパン（トップ）・ホワイトリンク（トップ）・シード（トップ）・アイオイクス（`/service/seo-consulting/`）・SEデザイン・CoDigital・DCC（`/aio_service/`）・AtoZ design・ルーシー（`/services/ai-program`）・アマノート（`/service/content-marketing/llmo-consulting/`）・ステラジェント（`/ja/ai-search-dock`）。プエンテ「PUENTE AEO Booster」は AEO 対策 SaaS（ツール）で、支援会社ではないので未精査
- precheck ✅ 全項目OK → source `11c513b` → deploy `3f43279a` → 本番（push から約6分で反映・空コミット不要）`/company/likg/` 200・sitemap 148（ローカルと一致・新URL掲載）・トップ 108社・AEO「企業27社」・LLMO「企業35社」・Web制作「企業29社」。計測リンク 0本（変更なし）。GSC sitemap 再送信 09:28（isPending）

### 2026-11-01（朝）
- **株式会社W-ENDLESSを追加（108→109社・149ページ・AEO 27→28・LLMO 35→36）**。AEO（最も薄い領域）狙い。大阪市西区新町（東京支社 恵比寿）のデジタルマーケティング（SEO・広告・オウンドメディア）会社。候補は大阪のAIO対策会社の比較記事（shopowner-support）の掲載社名から拾い、公式サイトだけで確認した
  - officialUrl `www.w-endless.co.jp`（slug `w-endless`）。根拠 `/blog/servicelist/llmo-consulting/`（「LLMOコンサルティング（AIO/GEO/AEO・AI検索対策）」＝サービス名に AEO を明示。アドカル・Cozies・LiKG と同じ扱い。`/blog/servicelist/` のサービス一覧からリンクあり）＝aeo・llmo
  - reject: web-seisaku（自動判定の根拠が `/message_history/` の沿革「創業時に…ホームページ制作などWEB領域の事業を展開」。現在のサービス一覧は LLMOコンサル・SEOコンサル・オウンドメディアのみ）
  - 料金は公開（トライアル 30万円／3ヶ月・LLMO診断 15万円・LLMOコンサル 月30万円（プラン欄は最短3ヶ月、同ページ FAQ は「6か月から」と食い違い→両方を記載）・運用代行 月50万円〜・SEO＋LLMO 月80万円〜（税別））を facts に。実績は `/blog/achievement/`（SEO 支援事例。件数の明記なし）。社名・設立 2014年12月24日・資本金 900万円・従業員 74名（2025年11月時点）・代表 平峯 翔一は `/company/`（company-facts は判断待ちのため未登録）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず
  - ⚠️ 今日も `fetch-service-facts.py -h` を誤って起動しかけ即停止（データ変更なし）。引数なしは全社巡回になるので、使い方は本ファイル冒頭を見る
- 見送り: 売れるネット広告社（AEO施策「売れるAI最適化」の提供元・売れるAIマーケティング社は業務を SOBAプロジェクトへ移管済み。移管先の公式サイトに AEO 表記なし）、Tech Knowledge Base（Sighted は AEO 計測 SaaS。会社のサービスページは「AI認知モニタリング」で AEO 表記なし＝PUENTE と同じ扱い）、anadigi（ローカルビズ。AEO はプレスリリースのキーワードのみ・公式サイトに表記なし）、大阪の比較記事の他社（AIMA・AIOマーケティング・DY Growth Strategy・オレンジソフトウェア・S&Eパートナーズ・バリューエージェント・創希＝サービスページに AEO 表記なし。プレジャークリエーション `/llmo-ai/` は「LLMOはAIOやAEO、GEOなどと様々な呼ばれ方があります」の言い換え説明1回のみ＝サービスとしての AEO 明示ではない）
- precheck ✅ 全項目OK → source `4f980b4` → deploy `583bada6`
- 本番（push から約8分で反映・空コミット不要）`/company/w-endless/` 200・sitemap 149（ローカルと一致・新URL掲載）・トップ 109社・AEO「企業28社」・LLMO「企業36社」。計測リンク 0本（変更なし）

### 2026-11-02（朝）
- **株式会社トライエッジを追加（109→110社・151ページ・AEO 28→29・Web制作 29→30・生成AI研修 31→32）**。AEO（最も薄い領域）狙い。中央区銀座の BtoB マーケ・CRM（HubSpot ゴールド／Zoho 認定パートナー）支援会社で、2026年に AEO 事業を立ち上げ。候補は検索結果（「AEO対策」構造化データ・FAQ 実装の支援会社）から拾い、公式サイトだけで確認した
  - officialUrl `triedge.co.jp`（slug `triedge`）。根拠 `/service/aeo`（「AEO対策（AI検索最適化）」構造化データ・FAQ設計・コンテンツ最適化・被引用〜商談化の測定）＝aeo／同ページの「Webサイト構築（AEO対応）」（作り直す形で実装まで当社。料金ページにも OPTION として掲載）＝web-seisaku／`/service/training`（ビジネスAI実践研修。Claude を実務で使う法人向け・2日間11時間）＝ai-kenshu。いずれも `/service` のサービス一覧からリンクあり
  - reject: llmo（自動判定の根拠がトップの JSON-LD knowsAbout/serviceType。`/service/aeo` の本文は「AEO（AI検索最適化）」だけで LLMO は title タグのみ＝Advanced AI Partners と同じ扱い）
  - 料金は公開（`/service/price`：AEO基盤 初期10万円＋月35万円・最低6ヶ月／可視化つき月45万円／Webサイト構築（AEO対応）月15万円〜／研修 1名40万円。税込・税別の記載なし）を facts に。実績は `/case`（HubSpot・Zoho の CRM 事例が中心）と「支援実績 140社超（2026年8月時点）」を全社の数字と明記。社名・設立 2011年9月21日・代表 中野 三四郎・中央区銀座1-12-4・法人番号 2011401016037 は `/company`（company-facts は判断待ちのため未登録）
  - `/service/ai-staff`（AI社員＝チャット常駐・CRM連携・承認フローつきの業務AI）は「エージェント」の語がなく自動判定にも掛からないため ai-agent は付けていない（判断待ち）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず
- 見送り: Owned（`/aio/` は AIO/LLMO 対策。AEO は FAQ の「LLMO・GEO・AEOと呼ばれることもあります」の言い換え1回のみ＝プレジャークリエーションと同じ扱い）、StockSun（`/service/llmo/`）・KAZET AI（`aio-llmo-overview.com`）・オロパス（`/brandchecker.html`＝SEOツールの機能）＝AEO 表記なし、テクロ（公式が 503）
- precheck ✅ 全項目OK → source `8c3d63a` → deploy `188e670f`
- 本番（push から約13分で反映・空コミット不要）`/company/triedge/` 200・sitemap 151（ローカルと一致・新URL掲載）・AEO「企業29社」・Web制作「企業30社」・生成AI研修「企業32社」・LLMO「企業36社」（変化なし）。計測リンク 0本

### 2026-11-02（12:00 成長ルーチン）企業ページに「事業内容の答え」
- **GSC（10/3〜10/30）**: バクリ系は全て `/company/bakuri/` 着地・クリック0（「llmo対策コンサルバクリ株式会社」437・10.8位／「aio対策llmoバクリ株式会社」112・10.0／「llmo対策 バクリ株式会社 コンサルティング」46・10.7／「llmo対策 aio バクリ株式会社」44・10.4 ほか）。「メディアリーチ」35・14.2／「株式会社メディアリーチ」26・17.6（`/company/mediareach/`）。「lionai」29・7.1（`/company/lion-ai/`）
- **`data/company-summary.json` を新設**（slug ごとに title・h1・description・headline・rows[{label,text,source}]・checkedAt）。`lib/data.ts` の `summaryOf(slug)` → 企業ページはある企業だけ title/description/h1 を差し替え、h1 直下に出典つきの事業内容表を出す。fetch-service-facts.py はこのファイルを触らない（--rescore でも戻らない）。service-facts.json は未変更
  - バクリ（公式 `/company/about/`・`/service/`・`/service/ai-countermeasures_llmo-consulting/` を 11/2 確認）: 事業内容・LLMO支援内容（1ヶ月目 戦略策定／2ヶ月目以降 内部最適化・llms.txt・構造化データ／外部施策／ナレッジ移管）・料金「月額 30万円〜 / 契約期間 3ヶ月〜」＋トライアル診断・6ヶ月〜推奨・依頼の流れ・所在地／代表。**rag・aeo（判断待ち）は未変更**
  - メディアリーチ（`/company`・`/service`・`/seo-consulting/llmo-service`・`/seo-consulting`）: LLMO は DolphinX AIO 導入前提・金額は見積り・契約期間の縛りなし／SEO は月額20万円〜・6ヶ月以上
  - ⚠️ 既存データの気づき（未変更・判断待ち）: メディアリーチの priceNote「月額20万円」は `/seo-consulting` の **SEOコンサルティング**の料金（LLMO は見積り）。LionAI は公式トップの会社案内で**運営会社が WONQ株式会社**（Lion AI はサービス名）で、トップに規模別の料金例（10万/30万/60万円・税抜・月20/60/120時間）があるのに priceDisclosed=false・社名「株式会社LionAI」。直すと社名表示・/data/ の集計が変わるので今回は触らず
- title 変更: `/company/bakuri/`・`/company/mediareach/`（11/2）→ 11/9 まで title を変えない
- precheck ✅ 151ページ全項目OK → source `8c28bcc` → deploy `73db1f5d`。sitemap・opendata は差分なし。計測リンク 0→0

### 2026-11-03（朝）
- **株式会社ウェスタナを追加（110→111社・sitemap 154→155・AEO 29→30・LLMO 36→37・Web制作 30→31・AI開発 53→54・DXコンサル 64→65・生成AI研修 32→33・業務自動化 27→28・RAG 32→33・チャットボット 26→27）**。AEO（最も薄い領域）狙い。神戸市東灘区（六甲アイランド）の中小企業向け AI導入支援・Webマーケティング会社。候補は検索結果（神戸の AEO 対策）から拾い、公式サイトだけで確認した
  - officialUrl `www.westana.co.jp`（slug `westana`）。根拠 `/web-marketing/aeo/`（グローバルナビ「AEO・AIO対策」。現状診断→設計→伴走運用→内製化、FAQ・構造化データ・明快な定義）＝aeo・llmo（サービス名に AIO を明示。and media と同じ扱い）／`/ai/development/`（AIシステム開発・料金表にライト「簡易AIチャットボット構築」・エンタープライズ「RAG構築」）＝ai-kaihatsu・chatbot・rag／`/ai/consulting/`（AIコンサルティング・メニュー「業務のAI化」＝見積書・FAX注文書入力・メール仕分け等）＝dx-consul・gyomu-jidoka／`/ai/ai-seminar/`（AIゼロイチセミナー＝社内研修）＝ai-kenshu／`/ai/nanopico/`（AI×ウェブサイト構築サービス）＝web-seisaku
  - reject: naisei-shien（AEO ページの「04 内製化」＝AEO ノウハウを残す伴走の説明。bon と同じ扱い）／gazo-onsei（開発事例と対応技術表の「写真認識」のみ。料金表・サービス区分に画像認識のメニューなし）。`/ai/development/` の対応技術表に「AIエージェント」があるが自動判定に掛からず ai-agent は付けていない（判断待ち）
  - 料金は公開（AIコンサル 月10万円〜・AI顧問 月5万円・最低6ヶ月・AI開発 10万/50万円〜・nanopico 月7,000円（いずれも税別）。AEO・AIO対策は一律の金額なし）を facts に。実績は `/ai/` の「AIゼロイチセミナー 延べ950社・1,400名超」をセミナー受講の数と明記。社名・設立 2019年6月28日・代表 井上 勝典・神戸市東灘区向洋町中6-9 は `/about/`（company-facts は判断待ちのため未登録）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず
  - ⚠️ 作業中に `fetch-service-facts.py --help` を実行したところ引数解釈が無く**全社巡回（main）が始まった**。数社分の取得で kill し、service-facts.json は最後に一括で書く作りのため未変更（git diff で確認）。このスクリプトに --help は無い
- 見送り: アイティクラウド（ITreview。AEO は「レビューサイト掲載の効果」の訴求で、AEO記事・AEO分析コンサルはプレスリリースのみ・サービスページなし）、フィードフォース（Answer IO は AI検索計測ツールで AEO 表記なし）、Charlesworth（`/jp/answer-engine-optimization` に AEO サービスページあり。ただし契約主体は英国法人 Charlesworth Publishing Services Ltd で日本の会社ではない＝判断待ち）、盛田一成（design-bureau.yokohama `/aeo/`。個人のコンサルタントで法人ではない）、Aurant Technologies・アシスト（AEO 表記なし）

### 2026-11-04（朝）
- **株式会社カンドウコーポレーションを追加（111→112社・sitemap 155→156・AEO 30→31・LLMO 37→38・Web制作 31→32）**。AEO（最も薄い領域）狙い。広島市西区のホームページ制作会社。候補は検索結果（AEO対策の FAQ ページ `/faq/ai-search/aeo_4/`）から拾い、公式サイトだけで確認した
  - officialUrl `can-do.co.jp`（slug `can-do`）。根拠 `/service/aeo/`（AI最適化。提供サービス「AI検索対策（AEO・LLMO）」・FAQ・構造化データ設計・AI検索診断。AEO と LLMO を分けて定義）＝aeo・llmo／`/service/`（サービス一覧。成果物に Webサイト制作・採用サイト制作・LP制作）＝web-seisaku。会社概要の事業内容にも「AEO対策」「LLMO・GEO対策」あり
  - reject: dx-consul（自動判定の根拠がトップ。`/service/dx/` の提供サービスはサイト診断・リニューアル提案・コンテンツ設計・運用サポート＝Webサイトの運用改善）
  - 料金は公開扱い（`/faq/phase/web_4/`：LP 30万円〜・コーポレートサイト 80万円〜・採用サイトや大規模サイト 150万円〜の目安。税込・税別の記載なし）。AI検索対策の金額はサービスページ・FAQ に記載なしと priceNote に明記（AI検索 FAQ を含む 68 ページで「万円」を確認）。実績は `/works/`（件数の明記なし）。社名・設立 平成3年2月15日・資本金 2,600万円・従業員 9名・代表 福原勘二／小田英男・広島市西区三篠町は `/about/`（company-facts は判断待ちのため未登録）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず。`content/articles/` の未追跡 draft 2本（news-20261029-08・news-20261104-08）はコミットせず、draft のため out/ にも出ていない
- 見送り: エイチリンク（`/service/llmo-consulting/`。「AIO対策・LLMO対策・AEO・GEOは、呼び方が違うだけでほぼ同じ」の言い換え説明のみ）、シーエスプラス（csplus.jp。AEO はブログ記事のみ・トップに表記なし）、Bridge（検索結果の `/llmo/` は LLMO・GEO・AIO 表記）
- 次の AEO 候補（未精査）: 福岡ECサイト（`/business/ai-search-engine/ai-search-engine/` に「AIO・LLMO・AEO・GEO・エンティティ設計・SEO」を連動して対策と記載）。Lifunext（トップに AEO 表記なし。`/llmo-consulting/` は未確認）
- precheck ✅ 全項目OK → source `686e6e6` → deploy `e1859b61` → 本番（push から約5分で反映・空コミット不要）`/company/can-do/` 200・sitemap 156（ローカルと一致・新URL掲載）・トップ 112社・AEO「企業31社」・LLMO「企業38社」・Web制作「企業32社」（旧値 30/37/31社 0件）。draft 2本は本番 404。計測リンク 0本（変更なし）。GSC sitemap 再送信 11/4

### 2026-11-05（朝）
- **福岡ECサイト株式会社を追加（112→113社・sitemap 158→159・AEO 31→32・LLMO 38→39・Web制作 32→33）**。AEO（最も薄い領域）狙い。福岡市博多区の EC サイト制作・AI検索対策の会社。候補は前回の見送り欄から
  - officialUrl `fukuoka-ecsite.co.jp`（slug `fukuoka-ecsite`）。根拠 `/business/ai-search-engine/ai-search-engine/`（事業内容「AI検索 集客エンジン」。「AIO・LLMO・AEO・GEO・エンティティ設計・SEO」を連動して対策と明記し、FAQ で AEO の定義と自社の施策も記載）＝aeo・llmo／`/business/new-production/service_newcreate/`（ECサイト・Webサイトの新規制作。AIに理解・引用されやすいサイト制作を明記）＝web-seisaku
  - reject: dx-consul・naisei-shien（自動判定の根拠がコラム `/ai-search-lab/ai-search/ai-search-company-recommend/`。内製化の語は他社の紹介で、自社のサービスページに DX・内製化の記載なし）。`/business/fukuoka-system-development/` は EC 周りのシステム開発で AI 開発の記載なし＝ai-kaihatsu は付けていない
  - 料金は公開（`/ai-search-lab/ai-search-service/`：月3万/7万/20万円＋初期費用10万円。税込・税別の記載なし。プランの差は AI 記事生成の本数とレポート）。EC・Web制作の金額は記載なし。`/ai-search-plans/`（「料金・機能を詳しく見る」のリンク先）は 11/5 時点で 404。実績は `/business/ecsite/service_fukuokaecsite/` の「EC制作・支援実績 300社以上」を EC 全体の数字と明記。「AI検索流入 368%」は自社サイトの自己申告なので載せていない。社名・設立 2022年8月19日・代表 鳥井敏史・福岡市博多区は `/company/about/corporate_about/`（company-facts は判断待ちのため未登録）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず
- 見送り: Lifunext（`/llmo-consulting/`・トップ・会社情報とも AEO の表記なし。LLMO のみ＝AEO の候補から外す。月20万円〜・初期診断25万円〜の記載あり）
- **`/articles/ai-era-security/` の FAQ を修正（点検 C3）**：「当サイトでは、…管理しやすいと考えます」→「社内で使ってよいサービスと…管理しやすくなります」。読者への助言が当サイトの実施に読めたため。前付けに `updated: 2026-11-05`
- **`scripts/generate-sitemap.mjs` の lastmod を修正**：会社・領域ページが全ページ一律で最新の確認日になり、1社足すたびに約130ページの lastmod が動いていた。会社＝その会社の確認日（company-summary の確認日も見る）、領域＝所属企業の確認日の最大、トップ・/data/＝全体の最大に変更。11/5 時点は 131 ページ分の 11-04 が実際の確認日に戻る

### 2026-11-05（12:00 成長ルーチン）LionAI・アノテテ・仁頼に「事業内容の答え」
- **GSC（10/6〜11/2）**: 「lionai」29@7.1（`/company/lion-ai/`）／「anotete」23@7.3・「あのテテ」10@9.8（`/company/anotete/`）／「株式会社仁頼」23@6.0（`/company/jinrai/`）。いずれもクリック0・社名検索
- `data/company-summary.json` に3社を追加（title・h1・description・冒頭の出典つき表。公式を 11/5 確認）。service-facts.json・category-keep.json・評点類は未変更。`--rescore` は未実行
  - LionAI: 公式の会社案内は **WONQ株式会社**（Lion AI はサービス名）。規模別の料金例 10万/30万/60万円（税抜・20/60/120時間/月）・見積り制・導入の流れ・福岡市中央区天神。title/h1 は「Lion AI（LionAI）」＋ WONQ の表記（「株式会社LionAI」は公式で確認できないので使わない）。表の「運営会社」「料金例」行に、当サイト掲載名と下部の料金欄が古い判定であることを明記
  - アノテテ: Tebot 3プラン（年間契約時）・ShareMind・Claude Code導入支援・Boost Dev の納期・所在地。「あのテテ」は公式ページで確認できないと「社名の表記」行に明記（title には入れていない）
  - 仁頼: GEO Hack 4プラン・Webサイト制作の参考価格帯・AI FIT・依頼の流れ・所在地。title/h1 に読み「じんらい」
- ⚠️ 判断待ち（未変更・11/2 から継続）: LionAI の service-facts（社名「株式会社LionAI」・priceDisclosed=false・priceNote の断片）。直すと社名表示・一覧・JSON-LD・/data/ の集計が変わる。それまで同ページの確認結果欄と JSON-LD は旧社名・旧判定のまま
- title 変更: `/company/lion-ai/`・`/company/anotete/`・`/company/jinrai/`（11/5）→ 11/12 まで title を変えない
- 本番確認で JSON-LD の WebPage 名が旧 title・dateModified が旧確認日のまま（`lib/seo.tsx` の companyLd は summary を見ていない）と判明 → company-summary に `ldWebPage: true` を新設し、3社だけ title・確認日に揃えた。**バクリ・メディアリーチは 10日ルールのため未適用（旧名・2026-09-23 のまま。11/12 以降に `ldWebPage` を足す）**

### 2026-11-05（16:00 遅れ挽回ルーチン）7社に「事業内容の答え」
- **GSC（10/6〜11/2）**: 「エクサプラザ」11@7.4（`/company/explaza/`）／「queue株式会社」8@15.9（`/company/queue-tech/`）／JetB の評判語 7@7.9（`/company/jetb/`）／「advanced ai partners」7@10.0（`/company/aaip/`）／「株式会社ai native」7@9.0（`/company/ai-native/`）／「株式会社風音屋」6@9.5（`/company/kazaneya/`）／「アムール株式会社」4@15.8（`/company/amour-inc/`）
- `data/company-summary.json` に7社を追加（title・h1・description・冒頭の出典つき表・`ldWebPage: true`。公式を 11/5 確認）。service-facts.json・category-keep.json・評点類は未変更。`--rescore` は未実行。7社とも 10/26 以降の変更なし（git log で確認）。sitemap の差分は7社の lastmod のみ
  - エクスプラザ: Palma プロ 月2,000円／名（税抜）・法人は個別提案、AIPM研修（全4回・各2時間・料金は問い合わせ）。「エクサプラザ」は公式ページで確認できないと「社名の表記」行に明記（title には入れていない）。`partner.explaza.jp` は JS 描画なので Chrome headless で確認
  - Queue: 料金は個別見積もり。自社発表の効果値（AI引用改善率 +460% 等）は載せていない
  - JetB: 評判語は title・本文に入れず、「評判を調べている方へ」行で当サイトは評判を評価しないと明記。Our AI面接（定額制・契約1年・金額掲載なし）・特商法の解約条件。比較記事の「月額換算 7.5万円〜」は第三者の情報なので不採用（従来の方針と同じ）
  - AAIP: 費用は無料ヒアリング後に概算。固定価格パッケージと記載があるが金額の掲載なし
  - AI Native: AX パートナーシップ 月300万円〜・CMS Migration 50万/150万/300万円〜（保守 月5〜20万円）
  - 風音屋: 金額の掲載なし
  - アムール: 月10万/30万/50万円（税抜）・初期無料・最低6ヶ月
- ⚠️ 判断待ち（未変更）: AI Native の service-facts「ライトプラン 750,000 円」「実績 19社」は 11/5 の公式で見当たらない（同ページの表に明記）／アムールは categories 空・料金未確認のままだが公式は AIO/LLMO 専業で料金公開（llmo 等を付けると領域の社数と /data/ が変わる）／エクスプラザの料金欄・風音屋の実績欄も表と食い違う（表に明記）
- title 変更: 上記7社（11/5）→ 11/12 まで title を変えない

### 2026-11-06（朝）
- **アズ・マーケティング株式会社を追加（113→114社・sitemap 160→161・AEO 32→33・LLMO 39→40・Web制作 33→34・チャットボット 27→28）**。AEO（最も薄い領域）狙い。埼玉県越谷市のマーケティング支援会社。候補は Yahoo 検索から拾い、公式サイトだけで確認した
  - officialUrl `az-mark.jp`（slug `az-mark`）。根拠 `/service/aeo-llmo/`（「AEO/LLMO対策」。8施策・FAQ で AEO と LLMO を定義し一体で提供）＝aeo・llmo／`/service/web-creation/`（コーポレート・採用・サービスサイト・LP の制作）＝web-seisaku／`/service/saas-product/`（自社の AIチャットボット AIComms）＝chatbot
  - reject: rag（`/service/product-development/` の「生成AI・LLM・RAG・AIエージェント等」は実装技術の列挙）。同じ箇所の ai-kaihatsu・ai-agent は自動判定に掛かっておらず付けていない
  - 料金は公開扱い。ただし AEO/LLMO対策・Web制作は個別見積り（AEO/LLMO は最低6ヶ月契約が基本）で、金額は自社ツールのみ（AIMention 税込・`/tokusho` で確認／AIComms 税抜・`aicomms.jp/pricing`）と priceNote に明記。実績は `/case/` の「延べ100社以上のマーケティング支援」を全体の数字と明記。「引用率」等の自社発表の効果値は載せていない。社名・設立 2024年7月1日・代表 菊地真人・越谷市は `/about/`（company-facts は判断待ちのため未登録）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず。`content/articles/` の未追跡 draft 6本は全て `draft: true` で、コミットせず out/ にも出ていない。news-20261106-08 は out/ にあり
- 見送り: ウェスタナ・AliveCast は掲載済み。deca.marketing（ギブリー）は AEO 表記あり、料金は個別見積もり、事例の掲載なしで未精査（`/service/marketing/aeo/`）＝次の候補。IT-cares（`it-cares.biz/aeo/service/`）は AEO サービスページあり、法人格は未確認＝次の候補。Oz link は判断待ちで使っていない
- precheck ✅ 全項目OK → source `cb0048f` → deploy `2dd7ff9c` → 本番（push から約16分で反映・空コミット不要）`/company/az-mark/` 200・sitemap 161（ローカルと一致・新URL掲載）・トップ 114社・AEO「企業33社」・LLMO「企業40社」・Web制作「企業34社」・チャットボット「企業28社」（旧値 0件）。draft 6本は本番 404・news-20261106-08 は 200。計測リンク 0本（変更なし）。GSC sitemap 再送信 11/6

### 2026-11-07（朝）
- **株式会社ギブリーを追加（114→115社・sitemap 165→166・AEO 33→34・Web制作 34→35・チャットボット 28→29・AIエージェント開発 39→40・AI開発 54→55・DXコンサル 65→66・内製化 35→36・生成AI研修 33→34）**。AEO（最も薄い領域）狙い。渋谷区のコンサルティング・システム開発会社で、AEO は同社のマーケティングDX事業 DECA（`deca.marketing`。フッターに運営企業 `givery.co.jp`・© Givery, Inc.）が提供
  - officialUrl `givery.co.jp`（slug `givery`）。根拠 `deca.marketing/service/marketing/aeo/`（AEOコンサルティング。診断・方針・実装・定点観測）＝aeo／`deca.marketing/service/marketing/cms-migration/`（Givery Next for CMS。WordPress移行・AI検索対策Web構築、情報設計を含むリニューアルにも対応）＝web-seisaku／`deca.marketing/service/contactcenter/chatbot/`（チャットボットの構築・運用）＝chatbot／`givery.co.jp/services/ai-lab/`（生成AI活用コンサルティング・PoC〜本番の開発支援・内製化支援・生成AI研修）＝dx-consul・ai-kaihatsu・naisei-shien・ai-kenshu／`gomana.ai/service/agent/`（AIエージェント構築支援。© Givery, Inc.）＝ai-agent
  - reject: gyomu-jidoka（自動判定の根拠が `/company/` の役員経歴）
  - 付けていないもの: llmo（AEO ページの「GEO・LLMOと呼ばれることもあります」は言い換え説明で、Advanced AI Partners・AliveCast と同じ扱い）／rag（自動判定に掛からず。`/services/` の「RAGチューニング」、`/services/ai-lab/` の「RAG研修」、チャットボットの「ナレッジ検索（RAG）」はある）。`givery-consulting.com` は別法人（株式会社ギブリーコンサルティング）なので根拠にしていない
  - 料金は公開扱い。ただし AEO・Givery Next for CMS は個別見積りで、金額は Givery AI 顧問（月33万円〜・月165万円〜・税込）のみと priceNote に明記。実績は `deca.marketing/cases/`（AEO の事例ではない）と `/services/ai-lab/` の「1,000社超の生成AI導入・活用支援」を AEO のみの数字ではないと明記。AEO ページの自社実測「627回／日」等は載せていない
  - **`data/company-facts.json` に登録**（9社目）: 設立 2009年4月28日・資本金 5,000万円・従業員等 581名（グループ全体・2025年6月現在）・代表 井手 高志・渋谷区南平台町は `givery.co.jp/company/`（11/7 確認）。従業員数は「従業員等」で始まるので JSON-LD の numberOfEmployees には出ない（グループ全体の数字なので出さなくてよい）。既存の未登録社は埋めていない
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず
- 次の候補: アイティーケアーズ合同会社（`it-cares.biz`。宇都宮市大通り3-5-18-4F・代表 鈴木 茂樹・2016年法人化は `/company`）。`/aeo/service/`（AEO対策サービス）に AEO の明示あり、`/price` に AEO 内部調整提示書 2万円・改善 9万円〜・AEO＋SEO 月2.9万円（税別）、`/works` に制作実績 300件以上。11/7 時点で基準を満たす（1社の枠のため未追加）
- precheck ✅ 全項目OK → source `c037b4e` → deploy `ac75f7f0` → 本番（push から約9分で反映・空コミット不要）`/company/givery/` 200・sitemap 166（ローカルと一致・新URL掲載）・トップ 115社・AEO「企業34社」ほか8領域の新件数（旧値 0件）・設立欄と JSON-LD foundingDate 2009-04-28。計測リンク 0本（変更なし）。GSC sitemap 再送信 11/7

### 2026-11-08（朝）
- **アイティーケアーズ合同会社（IT-cares）を追加（115→116社・sitemap 167→168・AEO 34→35・Web制作 35→36）**。AEO（最も薄い領域）狙い。宇都宮市のホームページ制作・SEO・AEO対策の会社。候補は 11/7 の「次の候補」から。公式サイトを 11/8 に確認
  - officialUrl `it-cares.biz`（slug `it-cares`）。根拠 `/aeo/service/`（「AEO対策サービス」。FAQ設計・情報構造の整理・サービス説明の具体化・内部リンク・導線の再設計。グローバルナビ「AEO対策」）＝aeo／`/homepage-development`（企業サイト・店舗サイト・サービスサイト・LP の制作）＝web-seisaku
  - reject: dx-consul（自動判定の根拠がトップの「AI導入支援など…ご相談にも対応」の一文。AI導入・DX のサービスページなし。`/web-consulting` は Web施策のコンサル）
  - 付けていないもの: llmo（調べた9ページに LLMO・GEO・AIO・生成AI の語なし）
  - 料金は公開（`/price`：AEO内部調整提示書 2万円・AEO対策改善・最適化 9万円〜・AEO＋SEO 月2.9万円（いずれも税別）、ホームページ制作 8万円〜（税表記なし））を facts に。実績は `/works` の「300件以上のホームページ制作・リニューアル・Web支援」を AEO のみの数字ではないと明記
  - **`data/company-facts.json` に登録**（10社目）: 設立「2016年（合同会社として法人化。2009年に代表が個人事業として開始）」・代表 鈴木 茂樹・宇都宮市大通り3-5-18-4F は `/company`（11/8 確認）。設立日・資本金・従業員数は掲載なし（設立は年のみなので JSON-LD foundingDate は出ない）。mentions は AEO のみ true
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず。ギブリーの company-facts（判断待ち A/B）は未変更
- precheck ✅ 全項目OK → source `3893f31` → deploy `1856918a` → 本番（push から約5分で反映・空コミット不要）`/company/it-cares/` 200・sitemap 168（ローカルと一致・新URL掲載）・トップ 116社・AEO「企業35社」・Web制作「企業36社」（旧値 0件）・設立欄・代表者欄。計測リンク 0本（変更なし）。GSC sitemap 再送信 11/8 09:24（isPending）

### 2026-11-09（朝）
- **deca.marketing は見送り（重複）**: 11/6 の「次の候補」に残っていた deca.marketing は、11/7 に追加した株式会社ギブリーのマーケティングDX事業 DECA のサイトだった。11/9 に公式を再確認：`/about/` の「運営会社 株式会社ギブリー」（渋谷区南平台町15-13 帝都渋谷ビル8F）・フッター「© Givery, Inc.」、`/service/marketing/aeo/`（AEO（AI検索対策）コンサルティング）は 200。この AEO ページは既にギブリーの aeo の根拠（category-keep.json）で、本番 `/company/givery/` にも掲載済み。別会社として足すと同じ会社が2行になるので追加しない。データ・本番の変更なし（116社・AEO 35社・sitemap 168 のまま）。ギブリーの company-facts（判断待ち A/B）は未変更
- 11/6・11/7 の「次の候補」はこれで両方消化（IT-cares は 11/8 に追加済み）。AEO の次の候補は未選定
- **ECマーケティング株式会社を追加（116→117社・sitemap 168→169・AEO 35→36・LLMO 40→41・Web制作 36→37）**。AEO（最も薄い領域）狙い。港区浜松町の Webマーケティング支援・サイト制作会社。候補は Yahoo 検索「AEO対策 会社」の2ページ目（`ecmarketing.co.jp`）。公式サイトを 11/9 に確認
  - officialUrl `ecmarketing.co.jp`（slug `ecmarketing`）。根拠 `/service/promotion/seo/`（「SEO/LLMO/AEO対策サービス」。サービス名・パンくず・グローバルナビに AEO を明示、本文は LLMO の視点を取り入れたコンサルティング）＝aeo・llmo／`/service/production/webdesign/`（戦略的Webサイト制作。コーポレート・サービス・EC・採用サイト）＝web-seisaku
  - reject: dx-consul（自動判定の根拠がトップ。`/service/strategic-operation/webmarketing-dx/` は Webマーケティング（CVR改善）のコンサルで AI導入ではない）／naisei-shien（根拠が業界別の制作事例一覧）
  - 料金はサービスページに記載なし→ priceDisclosed null（自動抽出の「月額 29ドル〜」は ECサイト構築ページのカート利用料なので不採用）。実績はトップ「制作実績500社超」を AEO のみの数字ではないと明記
  - **`data/company-facts.json` に登録**（11社目）: 設立 2010年12月・資本金 10,000,000円（1,000万円と表記）・代表 中山 高志・港区浜松町2-1-13 芝エクセレントビル7F は `/corporate/profile/`（11/9 確認）。従業員数は掲載なし。設立は年月のみなので foundingDate は出ない。mentions は AEO・LLMO・AIO・生成AI が true（GEO はトップ・サービス・会社概要に無し）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず。ギブリーの company-facts（判断待ち A/B）は未変更
  - 同じ検索で見た他社: Speee・CINC・PLAN-B・アドマノ・アズ・マーケティング・AliveCast・トライエッジ・イノーバ・LANY は掲載済み。Oz link は判断待ち。techsuite（AI検索パートナーズ）は TechSuite 掲載済み
- precheck ✅ 全項目OK → source `e23ea6b` → deploy `c61e4375` → 本番（push から約12分で反映・空コミット不要）`/company/ecmarketing/` 200・sitemap 169（ローカルと一致・新URL掲載）・トップ 117社・AEO「企業36社」・LLMO「企業41社」・Web制作「企業37社」（旧値 0件）・設立欄・代表者欄。計測リンク 0本（変更なし）。GSC sitemap 再送信 11/9

### 2026-11-10（朝）
- **株式会社ファーストイノベーションを追加（117→118社・sitemap 169→170・AEO 36→37・LLMO 41→42・Web制作 37→38・AIエージェント開発 40→41・業務自動化 28→29）**。AEO（最も薄い領域）狙い。中央区晴海の Web制作・マーケティング会社。候補は Yahoo 検索「AEO対策サービス 料金 税別」（2ページ目）から拾った QUERYA（`querya.jp`）。10/29 に「調べたページに AEO 表記なし」で見送った会社だが、運営する SEO・AIO・LLMO 専門メディア兼支援サービス QUERYA に AEO のサービスページができていた。公式サイトを 11/10 に確認
  - officialUrl `www.f-innovations.co.jp`（slug `f-innovations`）。根拠 `querya.jp/aeo`（「AEO対策（回答エンジン最適化）」。質問と検索意図の整理・結論と根拠・FAQ/比較/手順・表示と案内の改善の支援範囲と成果物。`querya.jp/services` の分野別サービスに AEO対策）＝aeo。QUERYA の運営は `querya.jp/company`「株式会社ファーストイノベーションが運営する」＋会社概要（社名・代表・設立・所在地が公式と一致）、`f-innovations.co.jp/service/llmo/` から `querya.jp` へリンクあり＝ギブリーの deca と同じ扱い／`/service/llmo/`（LLMO対策・月額10万円〜）＝llmo／`/service/hp/`（ホームページ制作 50万円〜）＝web-seisaku／`/service/lumina/`（AIエージェント導入 Lumina・月額5万円〜）＝ai-agent／`/service/sysytem/`（システム構築の「AI・業務自動化」）＝gyomu-jidoka
  - ⚠️ 自動判定の aeo の根拠 `f-innovations.co.jp/service/llmo/` は「関連情報」欄のニュース見出し（TechSuite のプレスリリース）の AEO で、根拠にしていない（keep で querya.jp/aeo に差し替え）
  - reject: dx-consul（自動判定の根拠がトップ。AIコンサル Optis は AI を使った月次の事業相談と制作支援）
  - 料金は公開（QUERYA `/support`：AIO 3プラン 初期30万/50万/80万円・月額10万/30万/50万円（すべて税別）、LLMO 月額10万円〜・HP制作 50万円〜（税表記なし））。AEO のページに金額なしと priceNote に明記。実績は `querya.jp/cases` が自社サイト・自社サービス・代表者の情報設計の例のみで、顧客の支援実績・件数の掲載なし→ casesDisclosed false
  - **`data/company-facts.json` に登録**（12社目）: 設立 2016年12月19日・資本金 10,000,000円（1,000万円と表記）・代表 木ノ根 雄志・中央区晴海3-13-1 DEUX TOURS EASTタワー52F は `/company/`（11/10 確認）。従業員数は掲載なし。mentions は会社概要ページの本文で判定（AEO は QUERYA 側にのみあるため false。生 HTML だと JSON-LD の「ImageObject」に GEO が誤一致するので本文で数えた）
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず。ギブリーの company-facts（判断待ち A/B）は未変更
- 見送り（同じ調査で見た社）: IR（札幌・`irw.jp/aeo/` は URL のみ aeo で本文は AIO 対策）、セブンアイズ（`llmo-1.com` は AEO を概念として説明するのみ）、ひとのて（`hitonote.co.jp` は AEO がコラムのみ・サービスページ seo/consulting/web/content に表記なし）、KAMERAD・From North・SEO Dash（トップに AEO 表記なし）。次の候補（未精査）: WEBRAIN（高槻市・`webrain.co.jp/service/seo/` に「SEO・AEO（AI）対策」と月額プラン。和文の法人名が未確認）

### 2026-11-11（朝）
- **株式会社ウィブレイン（WEBRAIN）を追加（118→119社・sitemap 172→173・AEO 37→38・LLMO 42→43・Web制作 38→39）**。AEO（最も薄い領域）狙い。大阪府高槻市のホームページ制作・SEO/MEO・SNS運用の会社。候補は 11/10 の「次の候補」。Yahoo 検索「AI検索対策 高槻」でも公式が出ることを確認。公式サイトを 11/11 に確認
  - officialUrl `webrain.co.jp`（slug `webrain`）。根拠 `/service/seo/`（「SEO・AEO (AI)対策」。グローバルナビ・ページ題に AEO、AIに伝わるコンテンツ設計・構造化データ・FAQ/HowTo 等の支援内容、FAQ で「SEO・MEO・AEO・GEO・LLMO」を対策すると明記）＝aeo・llmo／`/service/`（ホームページ制作：新規・リニューアル・LP・採用ページ・WordPress）＝web-seisaku
  - 料金は公開（`/service/seo/`：更新運用プラン 月額 33,000円／39,600円／55,000円／55,000円（税込）・最低半年契約・北摂地域10%割引）。ホームページ制作は個別見積り（`/about/` FAQ）。実績は `/hpworks/`（件数の明記なし）。「前年比3.2倍」「1.8倍」等の自社発表の効果値は載せていない
  - **`data/company-facts.json` に登録**（13社目）: 設立 2013年6月1日・代表 来栖 秀長・高槻市野見町4-6-2F は `/about/` 会社概要（11/11 確認）。資本金・従業員数は掲載なし。mentions は会社概要ページの本文で AEO・LLMO が true
  - `--new` → keep・facts → `--only` dry の結果を反映 → `--only` dry 差分0。reject なし。全社一括 dry は実施せず。ギブリーの company-facts（判断待ち A/B）は未変更

### 2026-11-11（16:00 遅れ挽回ルーチン）ウェスタナ・CREVIA・課題解決プラットフォームに「事業内容の答え」、ニュース2本に脆弱性の要点表
- **GSC（9/13〜11/8）**: 「ウェスタナ」4@7.8・「株式会社ウェスタナ」1@12（`/company/westana/`）／「株式会社crevia」4@9.5（`/company/crevia-ts/`）／「課題解決プラットフォーム」3@10.3・「株式会社課題解決プラットフォーム」2@7.0（`/company/0120/`）／「cve-2026-109849」6@9.3（`/articles/news-20261104-18/`）／「jvn#82782759」5@9.8（`/articles/news-20261029-14/`）。いずれもクリック0
- `data/company-summary.json` に3社を追加（title・h1・description・冒頭の出典つき表・`ldWebPage: true`。公式と国税庁 法人番号公表サイトを 11/11 確認）。service-facts.json・category-keep.json・company-facts.json・評点類は未変更。`--rescore` 未実行
  - ウェスタナ: 事業内容・AIコンサル 月10万円〜（税別・最低6か月）・AI顧問 月50,000円（税別・最低6ヶ月）・AI開発 10万/50万円〜・AEO/AIO は一律の金額なし・所在地／代表／設立・法人番号 7140001114134
  - CREVIA: AI検索対策 月33,000円（税込・SEO込み・最低3か月）・HP制作 30万円〜（税別）・MEO・構造化マークアップ・法人番号 3330001032840（登記商号「株式会社ＣＲＥＶＩＡ」。同名の別会社が横浜・長岡にあると明記）
  - 課題解決プラットフォーム: AI検索対策 月30万/50万円（税抜・初期15万円〜・最低6ヶ月）・業務改善AI・MEO・動画・法人番号 9012701017734
- ニュース2本: 冒頭（導入文の後）に JVN を 11/11 再確認した要点表（番号・対象製品・影響バージョン・内容・対処）、title/h1 に番号（「…（日時）Hinemosの脆弱性 CVE-2026-109849 ほか」「…Apache Struts 2 JVN#82782759 ほか」）、前付け `updated: 2026-11-11`
- ⚠️ 判断待ち（未変更）: 課題解決プラットフォームの service-facts priceNote「AI研修 ライト（半日）150,000円/人〜」は、11/11 の公式 `/ai-training/` が「研修は単体ではお受けしていません」で食い違う（表に明記）。ai-kenshu の領域を外すと領域の社数・/data/ が変わる
- 落ちたページ（トップ・category/naisei-shien・company/webridge 各 1→0）は偶然の範囲として未調査・未変更
- title 変更: 上記5URL（11/11）→ 11/18 まで title を変えない
- precheck ✅ 174ページ全項目OK → source `e6504be` → deploy `0787a6f8` → 本番（push から約10分で反映・空コミット不要）5URLで新 title・法人番号/要点表を確認、旧 title 0件。sitemap 174（ローカルと一致・lastmod の変化は5URLのみ）。計測リンク 0→0

### 2026-11-12（朝）
- **株式会社BOZUPを追加（119→120社・sitemap 177→178・AEO 38→39・LLMO 43→44・Web制作 39→40）**。AEO（最も薄い領域）狙い。横浜市中区（長野にも拠点）の店舗向け Web制作・MEO・動画広告の会社。候補は Yahoo 検索「"AEO対策" 料金プラン 制作会社 横浜」（未使用の語）。公式サイトを 11/12 に確認
  - officialUrl `bozup.co.jp`（slug `bozup`）。根拠 `/web-service/`（「AEO / AI Search Optimization」。サービス項目「02 — AEO：AEO対策（AIに発見・引用される設計）」、LLMO（構造化データ・NAP統一・llms.txt）→AIO（MEO）→AEO（FAQ・Answer-first）の3段階を分けて定義し全段階を実装すると明記、料金表「AI検索対策サイト制作」）＝aeo・llmo・web-seisaku（自動判定の aeo・web-seisaku の根拠はトップ → keep で /web-service/ に差し替え）
  - 料金は公開（制作費 120,000円〜・月額 20,000円〜（MEO・AEO運用込み）・すべて税別）を facts に。⚠️ 自動抽出の「月額30〜50万円」は `/online-ad/`（動画広告）の値なので不採用。実績は `/works/`（件数の明記なし）
  - **`data/company-facts.json` に登録**（14社目）: 設立 2013年5月2日・代表 笹田 祐介・横浜市中区日本大通７ 合人社横浜日本大通７ビル４Ｆ は `/company/`（11/12 確認）。資本金・従業員数は掲載なし。mentions は会社概要の本文で AEO のみ true（事業内容「AI検索対策サイト・LP制作（SEO・MEO・AEO）」）
  - `--new` → keep・facts → `--only` dry の結果を反映 → `--only` dry 差分0。reject なし。全社一括 dry は実施せず。ギブリーの company-facts（判断待ち A/B）は未変更
- 見送り（同じ調査で見た社）: カバズワース（kaba-design.jp。`/about/` に「AEO対策・GEO対策・AI検索対策にも力を入れています」とあるが、AEO のサービスページ・料金がなく法人格も未確認＝次の候補）、くるみ（`/services/aio-llmo` は AIO/LLMO のみ。AEO はブログのみ）、Mesut（名古屋。トップ・`/mentori-aio/` は SEO・AIO）、ソニーネットワークコミュニケーションズ（AEO はブログのみ・`/service/` に AEO なし）、one-clue（仙台。制作 Q&A で AIO/AEO/LLMO 対策の可否に触れるのみ）
- **点検 C3 `/company/jetb/`＝誤検知**：「当サイトでは社数を検証していません」は否定（免責）の文。主張は JetB 公式トップの「累計 3,000社 以上の導入実績」を帰属・出典つきで引用したもので、11/12 も公式トップに同じ記載。変更なし

### 2026-11-12（12:00 成長ルーチン）バクリ・メディアリーチの冒頭表を公式・国税庁と照合、JSON-LD を title・確認日に
- **GSC（10/13〜11/9）**: `/company/bakuri/`「llmo対策プロ バクリ株式会社」758@6.4・「aio対策llmoバクリ株式会社」669@6.2・「llmo対策 バクリ株式会社 コンサルティング」46@10.7・「llmo対策 aio バクリ株式会社」44@10.4（計1,585表示・クリック0）／`/company/mediareach/`「メディアリーチ」33@15.8・「株式会社メディアリーチ」29@17.6
- バクリ（公式 トップ・`/company/about/`・`/service/`・`/service/ai-countermeasures_llmo-consulting/`・サイトマップと国税庁を 11/12 確認）: 公式サービス名は「AIO対策 / LLMOコンサルティング」（無料相談は「AIO対策 / LLMO 無料相談会」）。**「LLMO対策プロ」は公式サイトで確認できず**＝title・h1 には入れず、表の「サービス名の表記」行に確認できなかったと明記。title/h1/description を公式サービス名＋料金（月額30万円〜・3ヶ月〜・トライアル診断）に。支援内容を現行の公式の区分（内部最適化・コンテンツ改修／外部施策・エンティティ強化／運用・モニタリング・内製化）に更新、公開事例2件・主要お取引先・法人番号 7011001148341 を追加。⚠️ 国税庁では**本店所在地が 2026/9/15 に渋谷区神宮前→新宿区納戸町へ変更**（公式の会社概要は神宮前のまま）＝両方を表に明記
- メディアリーチ（`/company`・`/seo-consulting/llmo-service`・`/seo-consulting` と国税庁を 11/12 確認）: 既存の表は公式と一致。法人番号 1120001242446（国税庁の商号・本店所在地と一致）・資本金 500万円（2026年3月時点）・LLMO支援実績「117社超（2026年4月末）／SEO 300社以上」（同社の発表値と明記）を追加。description に法人番号。title は変更なし
- JSON-LD: 2社に `ldWebPage: true`（WebPage 名＝表示中の title、dateModified＝2026-11-12）。summary のある企業で ldWebPage が無いのはこの2社だけだった（他13社は設定済み・summary の無い企業は既定の title と JSON-LD 名が一致）ので、テンプレート（`app/company/[slug]/page.tsx`）は変更なし
- 本文・JSON-LD の差分は2ページのみ（全178ページの表示テキストと JSON-LD を deploy と比較）。sitemap は2URLの lastmod のみ。service-facts.json・category-keep.json は未変更（バクリの rag・aeo 判断待ちは未変更）
- title 変更: `/company/bakuri/`（11/12）→ 11/19 まで title を変えない
- precheck ✅ 178ページ全項目OK → source `f2d1dc5` → deploy `839f3d18` → 本番（push から約3分で反映）2URLで新 title・法人番号・JSON-LD（WebPage 名＝title・dateModified 2026-11-12）を確認、旧 title・旧 JSON-LD 名 0件。sitemap 178（lastmod の変化は2URLのみ）。計測リンク 0→0。下部「確認結果」表の確認日 2026-09-23 は service-facts の巡回日なので未変更

### 2026-11-13（朝）
- **株式会社ロックスライフを追加（120→121社・sitemap 182→183・AEO 39→40・LLMO 44→45）**。AEO（最も薄い領域）狙い。港区虎ノ門のデジタルマーケティング・CMO代行の会社。候補は Yahoo 検索「GEO対策 AEO対策 支援 会社」（未使用の語）の8位に公式ページ。公式サイトを 11/13 に確認
  - officialUrl `rocks-life.jp`（slug `rocks-life`）。根拠 `/aeo-geo/`（「AI検索最適化（AEO・GEO）対策サービス」。AI引用診断・技術実装（llms.txt・構造化データ）・コンテンツ制作・サイテーション施策・月次レポート、AEO/GEO/LLMO の比較表）＝aeo・llmo（自動判定の根拠はトップ → keep で /aeo-geo/ に差し替え）
  - reject: ai-kenshu（自動判定の根拠 `/ai-answer-url-analysis-english-school/` は英会話教室5校の AI 回答 URL を分析した自社調査記事で、研修サービスではない）
  - 料金は公開（AI検索通信簿 初回 55,000円・改善ロードマップ 初回 55,000円・Pro 継続改善プラン 月額 165,000円（すべて税込）・実制作費/媒体費は別途）を facts に。実績は `/aeo-geo/` の「お客様の声」1件（件数の明記なし）
  - **`data/company-facts.json` に登録**（15社目）: 創業 2015年6月（公式の表記は「創業」なので founded に「（創業）」と付記）・資本金 4,800,000円・代表 古谷隆一・港区虎ノ門1-17-1 虎ノ門ヒルズビジネスタワー15階 はトップの「法人概要」（専用の会社概要ページなし・11/13 確認）。従業員数は HTML コメントアウトされた非表示行なので載せていない。mentions はトップ本文で AEO・GEO が true
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず。ギブリーの company-facts（判断待ち A/B）は未変更
- 見送り・未精査（同じ調査で見た社）: Synapse Arrows（自社の「おすすめ10選」記事のみ確認）、コネクテッドワン・ブリッジワールド（AEO はコラムのみ確認・サービスページ未精査）。「生成AI検索 最適化 支援 AEO」は解説記事が中心で新しい候補なし
- precheck ✅ 183ページ全項目OK → source `fd4dd39` → deploy `48287965`。計測リンク 0→0
- 本番（push 09:21 → 09:44 に反映・約23分・空コミット不要）: `/company/rocks-life/` 200・料金/代表/根拠URL 表示、`/category/aeo/` に掲載・40社表記、sitemap 183（ローカルと一致）。Indexing API 1本 200（tomomi-2 枠はこれで 0/55）

### 2026-11-14（朝）
- **AEO 候補3社はすべて見送り（会社の追加なし・121社のまま）**。公式サイトを 11/14 に確認
  - Synapse Arrows（`synapsearrows.com`。Synapse Arrows Pte. Ltd.＝シンガポール法人・UEN 202308737G）: `/services/ai-aeo/` は URL に aeo とあるが、本文・title は「AI映え診断の有料プラン」で AEO の表記なし（AEO は JSON-LD の knowsAbout のみ）。検索結果に残る旧 title「AEO/LLMO対策の料金」は現行ページにない
  - コネクティッドワン（`connected-one.world`。株式会社コネクティッドビレッジ・平塚市）: サイト作成ツール（ファネルビルダー）の SaaS。`/seo-ai-search`（機能ページ）・トップ・会社概要に AEO の表記なし。AEO はブログ記事（`/blog/aeo-guide` 等）と ebook のポップアップ名のみ（10/26 と同じ判断）
  - ブリッジワールド（`bridge-world.jp`。株式会社Bridge）: サービスは `/llmo/`「LLMOコンサルティング｜LLMO・GEO・AIO対策」。AEO は本文で「AIが直接回答を返す面（AEO）も…初期調査でスコープを決めたうえでご提案」と対象面として触れる1か所のみで、サービス名・ナビに AEO なし。AEO の専用ページはコラム（`/seo/column/aeo/`）のみ
- 追加で見た候補: 株式会社BoostX（`boostx-inc.com/ai-search-optimization/`「AI検索指名獲得パック」LLMO / GEO / AEO / AIO・初期22万＋月額22万円〜（税込）・最低6ヶ月。福岡市博多区・設立 2025年6月17日）。AEO は明記されているが、トップ・`/service/`（7つのサービス）・会社概要の事業内容のどこからもリンク・記載がない独立LP＝Oz link と同じ形なので判断待ち。データは追加後に戻した（未変更）
- **and media の料金欄を公式の現行プランに更新（判断不要・公式と食い違う値）**: `/aeo/` の料金が「サポート費用 月額10万円＋施策費用」から「and AEO」4プラン（Monitor 月5万・Guide 月15万・Action 月30万・Scale 月50万円〜、初月総額30万円・Monitor は初期施策任意、すべて税抜・最低6か月）に変わっていた。category-keep の facts と service-facts の priceNote を差し替え、`--only` dry 差分0。実績欄（`/company/` 累計支援実績150社）は 11/14 も同じで未変更
- precheck ✅ 187ページ全項目OK → source `4b60c4b` → deploy `c383abe1`（表示テキスト・JSON-LD の差分は `/company/andmedia/` と opendata の2ファイルのみ）。計測リンク 0→0

### 2026-11-15（朝）
- **株式会社LUCRISを追加（121→122社・sitemap 191→192・AEO 40→41・LLMO 45→46・Web制作 40→41・生成AI研修 34→35・業務自動化 29→30）**。AEO（最も薄い領域）狙い。滋賀県大津市（コラボしが21）の中小企業向け AI活用・システム開発・HP制作の会社（設立 2025年12月10日）。候補は Yahoo 検索「"AEO対策" サービス 中小企業 株式会社」（未使用の語）の9位 `lucris.jp/aeo/`。公式サイトを 11/15 に確認
  - officialUrl `lucris.jp`（slug `lucris`）。根拠 `/aeo/`（「AI検索対策（AEO対策支援）」。グローバルナビ・フッターの SERVICE に「AEO対策支援（AI検索対策）」、title に「AEO・AIO・LLMO」、5つのAI・検索での定点観測と改善の支援内容）＝aeo・llmo／`/marketing/`（HPリニューアル・新規制作）＝web-seisaku／`/ai-support/`（AI活用研修・自社業務を教材にした演習型）＝ai-kenshu／`/automation/`（業務効率化—システム開発／業務自動化）＝gyomu-jidoka（自動判定の aeo・ai-kenshu・gyomu-jidoka の根拠はトップ → keep で各サービスページに差し替え）
  - reject: dx-consul・naisei-shien（自動判定の根拠が `/feed/`＝コラムの RSS。サービスページに DX・内製化支援の記載なし）
  - 料金は公開（`/aeo/`：初期の土台づくり 50万円＋観測 月5万／運用 月10万／集客 月20万円（すべて税別・最低6ヶ月））を facts に。HP制作・AI研修・システム開発は「料金はご相談の際にご案内」。実績はトップの WORKS（社名なしの導入事例2件＋自社の AEO 実証1件。件数の明記なし）→ casesDisclosed true・casesSource トップ。効果値（40H→4H 等）は載せていない
  - **`data/company-facts.json` に登録**（16社目）: 設立 2025年12月10日・滋賀県大津市打出浜2-1 コラボしが21 B19 は `/about/`（11/15 確認）。代表者欄は `/about/` に無いので空（トップの「創設者 諏訪将志」は肩書が代表ではないため不採用）。資本金・従業員数は掲載なし。mentions は `/about/` 本文で AEO のみ true
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず。BoostX・Oz link・ギブリーの company-facts（判断待ち）は未変更
- 見送り・未精査（同じ調査で見た社）: Makutane（`makutane.co.jp/aeo/`「AEO・LLMO対策」がナビにある。法人格・会社概要は未確認＝次の候補）、SeekNext（福岡・`/service/seo` に AEO 表記なし）、MEcreate（名古屋・`/service/seo/` に AEO 表記なし）
- **点検 C3 `/company/jetb/`＝誤検知**（11/12 と同じ）：「当サイトでは社数を検証していません」は否定（免責）の文。JetB 公式トップの「累計 3,000社 以上の導入実績」は 11/15 も同じ記載。変更なし
- precheck ✅ 192ページ全項目OK → source `8fe3843` → deploy `7aee0de3`（表示差分は新ページ `/company/lucris/` と一覧・件数のみ）。計測リンク 0→0

### 2026-11-15（12:00 成長ルーチン）5社の冒頭表を公式と照合、仁頼・Queue に法人番号（国税庁）
- **GSC（10/16〜11/12）**: 「lionai」29@6.3（lion-ai）／「株式会社仁頼」29@6.0（jinrai）／「anotete」16@7.7・「あのテテ」10@9.4（anotete）／「jetb やばい」16@10.3c3（jetb）／「queue株式会社」12@18.2c1（queue-tech）
- 11/5 の冒頭表を各社公式（11/15 取得）と照合: **5社とも料金・所在地・サービス名に差なし**（LionAI=WONQ・10万/30万/60万円、仁頼 GEO Hack 4プラン・AI FIT・Web制作、アノテテ Tebot/ShareMind/Claude Code/Boost Dev、JetB 会社概要・3,000社・Our AI面接 定額/1年、Queue 個別見積もり・会社概要）
- 変更（company-summary のみ・checkedAt 2026-11-15・sitemap は2URLの lastmod のみ）:
  - 仁頼: 公式 /about/ に掲載の法人番号 4020001148080 を国税庁（商号・フリガナ ジンライ・本店）と照合して追記、代表者の読み、事業内容の現行表記（GEO Hack Suite の開発・提供が加わった）。description に法人番号
  - Queue: 国税庁の商号「Ｑｕｅｕｅ株式会社」・フリガナ キュー・法人番号 2010001243743・本店（会社概要と一致）を社名の表記行に。title/h1 に読み「（キュー）」、description に法人番号。同名の別法人の記載は一次情報で確認できず書いていない
- 変更なし: lion-ai・anotete（「あのテテ」は社名の表記行に既にあり）・jetb（評判語を書かない方針を維持）
- 競合比較: WebSearch は米国向けの結果で、「株式会社仁頼」は公式＋企業DB（salesnow 等・法人番号つき）、「queue株式会社」は企業DB・別の Queue 社、lionai/anotete/jetb は無関係の英語結果のみ
- title 変更: `/company/queue-tech/`（11/15）→ 11/22 まで title を変えない
- precheck ✅ 192ページ全項目OK → source `7297b2a` → deploy `e39f161a`（表示テキスト差分は2ページのみ）→ 本番（約2分で反映）新 title・法人番号・フリガナを確認、旧 title 0件。sitemap 192。計測リンク 0→0

### 2026-11-16（朝）
- **株式会社Makutaneを追加（122→123社・sitemap 196→197・AEO 41→42・LLMO 46→47・Web制作 41→42）**。AEO（最も薄い領域）狙い。11/15 に見送り・未精査として残した次候補。大阪市北区梅田の集客支援会社（設立 2026年2月26日）。公式サイトを 11/16 に確認
  - officialUrl `makutane.co.jp`（slug `makutane`）。根拠 `/aeo/`（「AEO・LLMO対策｜AI検索最適化」。グローバルナビ・フッターの SERVICE に「AEO・LLMO／AI検索対策」、`/service/` で「主力サービス 01」。調査・設計／改善提案／制作・実装／観測・改善の4工程と成果物の表、AEO・GEO・LLMO・AIO の用語表）＝aeo・llmo／`/service/`（Webの実務支援「HP・LP制作・クリエイティブ」）＝web-seisaku（自動判定の根拠はすべてトップ → keep で差し替え）。reject なし
  - 料金: AEO・LLMO と広告運用は「課題と支援範囲に応じた個別見積もり」で金額なし。`/service/` の Web集客・制作の運用支援 月1万円〜・テレアポ アポ単価3万円（税別）が公開されているので priceDisclosed true（priceNote に AEO は金額なしと明記）。実績は `/works/`（鉄板日和。ごいち の SNS・MEO 支援＋自社サイトの AEO 実装ショーケース。件数の明記なし）→ casesDisclosed true。売上倍率等の効果値は載せていない
  - **`data/company-facts.json` に登録**（17社目）: 設立 2026年2月26日・資本金 100万円・代表取締役 尾方修治・〒530-0001 大阪市北区梅田1-1-3 大阪駅前第3ビル 29F は `/company/`（11/16 確認）。従業員数は掲載なし。mentions は `/company/` 本文で AEO・LLMO が true
  - `--new` → keep・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず。BoostX・Oz link・ギブリーの company-facts（判断待ち）は未変更
  - ⚠️ `fetch-service-facts.py --help` は引数なし扱いで全社巡回が始まる（最後に service-facts.json を全上書き）。誤って起動したら書き出し前に止める（11/16 は途中で停止・差分なしを確認）
- 点検（11/16）: to-x-ai.com の指摘 0件
- precheck ✅ 197ページ全項目OK → source `96d8ad6` → deploy `7413507e`（追加は `/company/makutane/`・ほかはビルドID と一覧・件数）。計測リンク 0→0
- 本番（push 09:22 → 09:37 に反映・約15分・空コミット不要）: `/company/makutane/` 200・代表/料金/根拠URL 表示、`/category/aeo/` に掲載・42社表記、sitemap 197（ローカルと一致）。Indexing 枠は 0/55（使い切り）→ GSC に sitemap 再送（成功）

### 2026-11-17（15:00 やり直しルーチン）
- **株式会社BLJを追加（123→124社・sitemap 200→201・AEO 42→43・LLMO 47→48・Web制作 42→43）**。AEO（最も薄い領域）狙い。大阪市西区西本町の SEO対策専門会社。候補は Yahoo 検索「AEO対策サービス 株式会社 会社概要 大阪」（未使用の語）の1位 `bankluck-japan.co.jp/aio/`。公式サイトを 11/17 に確認
  - officialUrl `www.bankluck-japan.co.jp`（slug `bankluck-japan`）。根拠 `/aio/`（「AI検索対策（AEO・LLMO・AI SEO）」。ページ題・見出しに AEO、グローバルナビ「AI対策」のリンク先、4つの施策と FAQ）＝aeo・llmo／`/webdesign/`（WEBサイト制作・制作実績）＝web-seisaku（自動判定の根拠はすべてトップ → keep で差し替え）。reject なし
  - 料金: `/aio/`・`/webdesign/` に金額なし、`/seo/` の FAQ は「施策内容を精査した上で料金を提示」→ priceDisclosed null（ECマーケティングと同じ扱い）。実績は `/aio/` の「500社以上のクライアント」を全社の数字と明記。SEO事例の「+591%」等の効果値は載せていない
  - **`data/company-facts.json` に登録**（18社目）: 設立 2012年5月・代表取締役 梶井 雄介・〒550-0005 大阪市西区西本町1丁目2-1 AXIS本町ビル4F は `/company/`（11/17 確認・住所は公式表記のまま）。資本金・従業員数は掲載なし。mentions は `/company/` 本文（事業内容「AI対策(LLMO/GEO)事業」）で LLMO・GEO が true（全ページ共通のフッターの「AIO」見出しは数えていない）
  - `--new` → keep・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず。BoostX（明日既定案で見送り）・Oz link・ギブリーの company-facts（判断待ち）は未変更
- 見送り（同じ調査で見た社）: KOKORASHI AI（`kokorashi.com/services/ai-seo-aeo` に「SEO・AEO対策」・AI活用ページ制作 30万円〜の目安あり。ただし `/tokusho` の販売業者は屋号「KOKORASHI AI」・運営統括責任者は個人名で法人格なし＝個人事業。盛田一成と同じ扱いで対象外）、ファインドユニーク（`/llmo/` の AEO は title の併記のみ）、STSデジタル・つなぎ手・STAR SPARK・aaam・CommunityCreate・ブランディングワークス・アイ・セプト・メディアクロス（サービス/料金ページに AEO 表記なし）、EMPLAY（AEO 1回のみ・サービス名は AIO/LLMO）
- ⚠️ 手元に他セッションの未コミット記事（`content/articles/news-20261117-15.md` ほか）があったため、HEAD＋自分の data 4ファイルだけの worktree（/tmp）でビルドして出した（未完成の記事を本番に出さないため）。worktree は削除済み
- precheck ✅ 201ページ全項目OK → source `c515eae` → deploy `547a1dd3`（表示テキストの差分は新ページと一覧・件数のみ）。計測リンク 0→0。`__next*.txt` 混入 0
- 本番（push 15:10。15:13 に xnews の deploy が重なり、30分反映なし → 15:40 空コミット `2c97eedc` で再ビルド → 15:41 反映）: `/company/bankluck-japan/` 200・代表/設立/根拠URL/料金欄 表示、`/category/aeo/` に掲載・43社表記（旧42社 0件）、トップ 124社、sitemap 202（deploy と一致・xnews 15時の記事を含む）。Indexing API は 429 → GSC に sitemap 再送（204）

### 2026-11-18（朝）
- **BoostX は追加しない（既定案の実行＝変更なし）**。11/14 質問・11/17 宣言、MediaXAI の回答なし。独立LPのみ AEO 明記のため。データ・本番とも未変更
- **株式会社cantikを追加（124→125社・sitemap 205→206・AEO 43→44・LLMO 48→49・Web制作 43→44）**。AEO（最も薄い領域）狙い。神奈川県相模原市のホームページ制作会社。候補は Yahoo 検索「AEO対策 llms.txt 構造化データ 実装 プラン 円」（未使用の語）の5位 `cantik.co.jp/aio/`。公式サイトを 11/18 に確認
  - officialUrl `cantik.co.jp`（slug `cantik`）。根拠 `/aio/`（「ラクラクAI検索対策（AIO・AEO・GEO・LLMO対策）」。グローバルナビの事業・サービスに掲載、AIO/AEO/GEO/LLMO の4視点の表で AEO 行に「料金、対応地域、予約方法、選び方などを具体的に記載…構造化データを整えます」）＝aeo・llmo／`/web/`（ホームページ制作）＝web-seisaku（自動判定の根拠はすべてトップ → keep で差し替え）
  - reject: ai-kaihatsu・dx-consul・ai-kenshu（自動判定の根拠はトップの制作実績一覧の顧客の業種名「AIツール開発の…サイト制作」「DXコンサルの…」「生成AIの研修・開発…のコーポレートサイト制作」。該当のサービスページなし）
  - 料金は公開（`/aio/`：お試しAIO 月9,800円・王道AIO 月19,800円、税別・初期費用0円）を facts に。実績は `/aio/` の「直近3年で415件を制作」をホームページ制作の件数と明記。「Googleの口コミ 5.0」と GSC 掲載順位の自社実験値は載せていない
  - **`data/company-facts.json` に登録**（19社目）: 設立 2022年9月5日・資本金 9,100,000円・従業員 21名（業務委託も含む）・代表 東海林 武朗・〒252-0314 神奈川県相模原市南区南台5-21-17 セレス南台203号 は `/about/`（11/18 確認）。HTML コメントアウトされた行（執行役員 等）は使っていない。mentions は `/about/` 本文で AIO・生成AI が true
  - `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず。Oz link・ギブリーの company-facts（判断待ち）は未変更
- 見送り（同じ調査で見た社）: ディーアイシー（群馬・`/service/support` の AEO は GEO/LLMO/AIO/AEO の用語説明のみ）、AI Hack（AEO は「AIO は…AEO とも呼ばれます」の言い換えのみ）、Heiso Digital（`heiso.io` の AEO リニューアルは台湾系サイトで日本法人・会社概要を確認できず）、Japan Planning Communications（ad-market.jp。AEO はブログのみ）、検索順位の海賊（サービスは AIO コンサルで AEO 表記なし）、エールシステム（AEO 表記なし）
- ⚠️ 手元に他セッションの未追跡記事（content/articles/news-*.md 10本超）があるため、11/17 と同じく HEAD＋自分の data 5ファイルだけの worktree（/tmp/acn-wt）でビルドして出した
- precheck ✅ 206ページ全項目OK → source `a4bd9fe` → deploy `31e1dd9f`（表示テキストの差分は新ページ・一覧・件数・lastmod のみ）。計測リンク 0→0。`__next*.txt` 混入 0
- 本番（push 09:34 → 09:57 に反映・約23分・空コミット不要）: `/company/cantik/` 200・代表/設立/料金/根拠URL 表示、`/category/aeo/` に掲載・44社表記（旧43社 0件）、トップ 125社、sitemap 206（deploy と一致）。Indexing 枠は 55/55（使い切り）→ GSC に sitemap 再送（成功）

### 2026-11-18（12:00 成長ルーチン）アノテテ・AI Market の冒頭
- **アノテテ**（「anotete」88@6.9・「あのてて」22・「アノテテ」17、クリック0）: title/h1「株式会社アノテテ（anotete・あのてて）とは｜…」、description・headline に読み・anotete.co.jp・公式の自己紹介「伴走型のAI実装パートナー」。国税庁 法人番号公表サイトで 1120001245894・フリガナ「アノテテ」・堂島浜を確認し「所在地・代表者・法人番号」行に。Tebot/ShareMind/Claude Code/Boost Dev の料金・納期は 11/18 公式で再照合し一致（事実は不変）。checkedAt 11-18
- **AI Market**（「ai market」10@15.2）: company-summary を新設。AI Market は **BizTech株式会社**（豊島区東池袋・法人番号 7010401146748＝国税庁で確認）が運営する AI会社の選定・紹介サービス（公式）。紹介実績 1,000社超・掲載AI企業 100社超。下部の領域判定の根拠ページは「◯◯に強い企業」の紹介記事である旨を注記
- ⚠️ 判断待ち（未変更）: AI Market の service-facts（掲載名「株式会社AI Market」・13領域の keep）。公式で社名は確認できず、根拠ページは他社紹介記事＝本来は「AI会社の紹介サービス」で領域掲載の対象か要判断。直すと13領域の一覧・件数・/data/ が変わる
- precheck ✅（206頁）・計測リンク 0→0・表示テキストが変わったのは2ページ・sitemap lastmod は2URLのみ

### 2026-11-18（16:00 遅れ挽回ルーチン）Lion AI・AI Native・JetB に法人番号、JetB に「やばい・怪しい」の結論、ニュース2本に要点表
- **GSC（9/14〜11/15）**: 「lionai」41@6.7（`/company/lion-ai/`）／「株式会社ai native」15@7.9（`/company/ai-native/`）／「jetb やばい」19@11.6 c3（`/company/jetb/`）／「kb5131090 不具合」21@9.1（`/articles/news-20261111-21/`）／「cve-2026-117687」19@8.7・「dynamictemplateallowphp」5@9.6（`/articles/news-20261111-14/`）。3社とも 11/5 以降の変更なし（git log で確認）
- company-summary（title は3社とも変えていない）。国税庁 法人番号公表サイトは curl で POST 検索（`houzinNmTxtf` に全角の商号）して確認
  - Lion AI: 運営会社行に会社案内の事業内容、「所在地・代表者・法人番号」行に WONQ株式会社 6290001092309・フリガナ ウォンク・本店 天神1-11-1。headline を「Lion AI は会社名ではなくサービス名」の答えに。カナ表記（ライオンAI 等）は公式に無いので入れていない
  - AI Native: 法人番号 3011001173401（公式の適格請求書番号と一致・フリガナ エーアイネイティブ）。同じ読みの別法人 ＡＩＮａｔｉｖｅ株式会社（4011001173219・渋谷区広尾）がある旨の行を追加
  - JetB: 「評判を調べている方へ」行を「やばい・怪しいと調べている方へ（結論）」に。国税庁 6020001104775・フリガナ ジェットビー・本店一致、消費者庁「特定商取引法ガイド」執行状況（2021年度〜本年度）に名前なし（都道府県・他法令は未確認と明記）、契約1年・解約1ヶ月前・返品不可。口コミは書いていない
- ニュース2本: 冒頭に要点表・title に語・`updated: 2026-11-18`
  - news-20261111-21: KB5131090 の Known issues（slmgr 0x80041008＝KB5136487 で解消／SQL Server リンクサーバーの接続が残る＝未解消／WSUS のエラー詳細非表示）を Microsoft サポートで 11/18 確認。title「…KB5131090の不具合（既知の問題）ほか」
  - news-20261111-14: CVE-2026-117687（JVN・シックス・アパート・NVD・環境変数リファレンスで 11/18 確認）。DynamicTemplateAllowPHP の意味（1=許可/0=拒否、初期値 MT8以前1・MT9以降0、推奨 0）と 8.8.7 の挙動変更。title「…Movable Typeの脆弱性 CVE-2026-117687 ほか」
- 見送り: `/company/rocks-life/` は 11/13 新規追加（11/9 以降の変更あり）なので触らない
- 他セッションの未追跡記事があるため HEAD の worktree（/tmp/acn-wt）でビルド。precheck ✅ 207頁・計測リンク 0→0。表示テキストの差分は5ページ＋title が出る一覧・前後記事4ページのみ。sitemap lastmod は5URL
- source `5b17966` → deploy `2bbe5c70`（16:07 push → 16:08 反映）。本番 ?cb= で新しい値・旧ラベル 0件・sitemap 207 を確認
- 次の候補: KB5131090 の表に PowerShell 署名の UTF-8 検証の厳格化（公式 Improvements にあり。競合 NinjaOne が掲載）を足す余地

### 2026-11-19（朝）
- **Tabi Life株式会社を追加（125→126社・sitemap 210→211・AEO 44→45・DXコンサル 66→67）**。AEO（最も薄い領域）狙い。横浜市中区のホスピタリティテクノロジー企業（設立 2020年6月）。候補は Yahoo 検索「cotomu AEO 診断」（未使用の語。kansei-link の費用まとめに出た社名から辿った）の4位 `tabilife.co.jp/aeo/`。公式サイトを 11/19 に確認
  - officialUrl `tabilife.co.jp`（slug `tabilife`）。根拠 `/aeo/`（「AEO：AIに選ばれる」。グローバルナビの先頭に AEO、AEO監査（150問×ChatGPT/Gemini×5回）・改善ブリーフ・AI Profile（aeofacts.ai）・再監査の5段階、提供 Tabi Life株式会社）＝aeo／`/products/it-consulting/`（ITコンサルティング「DX戦略の立案からシステム設計、オフショア開発…一貫して支援」）＝dx-consul（自動判定の根拠はトップ → keep で差し替え）。llmo は付けていない（/aeo/ に LLMO・GEO・AIO の表記なし）
  - reject: web-seisaku（根拠はトップ FAQ の補助金説明に出る「ウェブサイト制作」）・data-kiban（根拠はトップ FAQ の IFHA 加盟施設向け導入後サポートの「データ分析支援」）
  - 料金: `/aeo/` は「料金は市場と業種に応じて設定します」で金額なし → priceDisclosed null（BLJ と同じ扱い）。実績は `/case-studies/` FAQ の「日本国内で400以上、ベトナムで15以上の施設に導入」をプロダクトの導入施設数と明記。/aeo/ の「4,000+ 件の検証済みファクト」は載せていない
  - **`data/company-facts.json` に登録**（20社目）: 設立 2020年6月・資本金 87,000,000円・従業員数 8人・代表取締役 山中隼人・〒231-0015 神奈川県横浜市中区尾上町5丁目77 吉住ビル 3F は `/about/`（11/19 確認）。mentions は `/about/` 本文で AEO のみ true（「AIO」は役職名 CAIO の一致なので false）
- **company-facts 未登録だったトライエッジを登録**（21社目）: 設立 2011年9月21日・代表取締役CEO 中野 三四郎・〒104-0061 東京都中央区銀座1-12-4 N&E BLD. 7階 は `/company`（11/19 確認・11/2 の記録と一致）。資本金・従業員数は掲載なし。mentions は AEO のみ true。残りの未登録（LiKG・W-ENDLESS・ウェスタナ・カンドウ・福岡ECサイト・アズ・マーケティング、and media・Cozies）は未変更
- 見送り（同じ調査で見た社）: Mesut（名古屋・トップに AEO 表記なし。サービスは AIO/LLMO）、くるみ（curumi.co.jp。/services/aio-llmo・/solutions/marketing/llmo・/lp/llmo に AEO 表記なし、AEO はブログのみ）、スタンドアロー（`/service/aio-aeo-chatgpt-ads` はアプリ向け AIO で AEO は2回のみ・未精査）
- `--new` → keep・reject・facts → `--only` dry の結果を反映 → `--only` dry 差分0。全社一括 dry は実施せず
- ⚠️ 手元に他セッションの未追跡記事があるため、HEAD だけの worktree（/tmp/acn-wt）でビルドして出した
- precheck ✅ 211ページ全項目OK → source `0d1ca37` → deploy `d188d5ec`。計測リンク 0→0。`__next*.txt` 混入 0

### 2026-11-20（朝）
- **点検 C3 2件を直した**: `/articles/news-20261119-08/`「当サイトでは、抽出結果を業務に使っている場合は…おすすめします」→「抽出結果を業務に使っている場合は、切り替え後の出力を確認してください。」／`/articles/news-20261119-14/`「当サイトでは、外部のメール配信サービスを使っている場合は…おすすめします」→「外部のメール配信サービスを利用している企業は、…不要な保存を減らしてください。」。「当サイトでは、〜を使っている」と続くため、当サイトの利用体験と読める。他記事に同じ型（「当サイトでは、…利用している／公開している…」）が5件ある（news-20261119-08 Synology、news-20261119-14 Claude・デモ用アカウント、news-20261118-18、news-20261120-08）。指定外なので未変更
- **AEO 企業の追加は見送り**（Yahoo 検索は使わず WebSearch で「アンサーエンジン最適化」「Answer Engine Optimization 対策 支援」「AEO対策サービス 提供開始 2026」「AEO支援/AEOコンサル」「AEO agency Tokyo」）。見た社: Arstruct（AEO は自社 SaaS「集客ラクダ」の機能のみ＝コネクティッドワンと同じ扱い）、Re-BIRTH（re-birth-ai.com がメンテナンス中で確認できず）、サングローブ（/aio-hp/ の AEO は関連記事タイトルのみ）、NTT東日本（AI検索対策パックに AEO 表記なし）、Dr.AISEO（AISEO/LLMO の計測 SaaS）、ベクトル（AEO ページなし・旧 owned ページ 404）、CooSy・Zenken（キャククル比較記事で LLMO/AIO のみ）。Speee・CINC・LANY・Onono・売れるネット広告社・AI Hack は掲載済みまたは過去に見送り済み
- 他セッションの未追跡記事があるため HEAD の worktree（/tmp/acn-wt）でビルド。precheck ✅ 214頁・計測リンク 0→0・`__next*.txt` 0。表示テキストの差分は2ページのみ。source `15608e0` → deploy `2d68a65c`

### 2026-11-20（12:00 成長ルーチン）ロックスライフの冒頭
- **ロックスライフ**（「株式会社ロックスライフ」17@7.6）: 11/13 新規追加のページだが親の指定で着手。company-summary を新設（title は作成から7日以内のため従来と同じ文字列で固定、h1「株式会社ロックスライフとは｜事業内容・所在地・AI検索最適化の料金」、description・headline・5行の出典つき表、ldWebPage）。値は公式 rocks-life.jp（法人概要: 創業 2015年6月・資本金 4,800,000円・虎ノ門ヒルズビジネスタワー15階・代表 古谷隆一・事業内容 デジタルマーケティング・PR／CMO代行／AEO・GEO事業）、/aeo-geo/・/cmo/（相談役 月30万円・おまかせ 月60万円 税抜・6ヶ月から）、国税庁 法人番号公表サイト（3010701030977・フリガナ ロックスライフ・2016-09-23 ウィズダムナイルから商号変更）を 11/20 確認。従業員数「10名」は公式 HTML のコメントアウト内なので使っていない
- **誤記訂正**: /aeo-geo/ の「AI検索 改善ロードマップ」が 11/13 キャッシュの 55,000円 → 11/20 公式 110,000円（税込）。category-keep.json と service-facts.json の priceNote を直した（--rescore 未実行）
- 他セッションの未追跡記事があるため HEAD の worktree（/tmp/g1120/tox-work/wt・作業後削除）でビルド。precheck ✅ 214頁・計測リンク 0→0・表示テキストが変わったのは rocks-life のみ・sitemap lastmod は1URL。source `a9e7a30` → deploy `368fdf32`（12:26 push → 12:27 には反映）

### 2026-11-20（16:00 遅れ挽回ルーチン）ファーストイノベーション・divx・ジオコード・ノーコード総合研究所の冒頭
- company-summary を4社に新設（title/h1/description/headline・4〜5行の出典つき表・ldWebPage）。値は各社公式と国税庁 法人番号公表サイト（`/tmp/c1120/tox-work/nta.sh` で POST 検索 → `henkorireki-johoto.html?selHouzinNo=`）を 11/20 確認
  - **ファーストイノベーション**（「ファーストイノベーション media」164@53・「first innovation media」62）: 運営メディア行＝公式サイト内「自社メディア」（/media/）・用語辞典・別サイト QUERYA（querya.jp「株式会社ファーストイノベーションが運営する検索・AI最適化の専門メディア」・統括責任者 木ノ根雄志）。オウンドメディア制作（受託）100万円〜。法人番号 3010001180432（同じ商号の別法人が多数ある旨も明記）。title/h1 に英字表記 First Innovation
  - **divx**（「divx」45@43・「divxとは」17@37）: 事業内容・プロダクト10件（/service-line）・会社概要（設立 2021-01-20・資本金 2,000万円・株主 株式会社div）・法人番号 8011001138168（フリガナ ディブエックス）・動画の DivX（DivX, LLC・divx.com）とは別法人の注記。⚠️ divx.co.jp は JS 描画のため headless Chrome（`--virtual-time-budget=8000 --dump-dom`）で取得。会社概要は `/about/company`
  - **ジオコード**（「ジオコード」24@40・「ジオコード seo」13@45）: 会社概要の事業内容・SEO の料金（通常プラン 15万円〜、組み合わせ例 月30万/20万/20万円〜・税の記載なし）・SEO 向け Web制作 300万/200万円〜・法人番号 4010401094677。下部の料金欄（Web開発 初期15万・月5万円〜）は未変更
  - **ノーコード総合研究所**（「ノーコード総合研究所」5@14）: **nocoderi.co.jp は ai-devlab.co.jp に転送され、公式の会社名は「株式会社AI開発ラボ」**。国税庁は 7011003017437・商号 ノーコード総合研究所のまま（本店所在地は公式と一致、2024-07-19 に EarlyWolf から商号変更の履歴）。summary は両方を明記。⚠️ 判断待ち: サイト全体の掲載名（service-facts の companyName・一覧）・officialUrl を AI開発ラボ／ai-devlab.co.jp に変えるか（一覧・領域ページ9領域に波及するため未変更）
- 風音屋・AAIP は 11/05 に冒頭の要点表あり＝変更なし
- 他セッションの未追跡記事があるため HEAD の worktree（/tmp/c1120/tox-work/wt）でビルド。precheck ✅ 215頁・計測リンク 0→0・表示テキストの差分は4ページ＋sitemap lastmod 4URL。source `97b38f4` → deploy `b09dc830`（16:08 push → 16:11 反映、本番 ?cb= で新 title 4件・旧 title 0件・sitemap 215）
- 落ちたページ（queue-tech・TOP・naisei-shien・araya・fixer・gixo・go-spiral・mediareach・webridge）は 11/18 の判定と同じ

### 2026-11-21（朝）
- **株式会社IDEATECHを追加（126→127社・sitemap 217→218・AEO 45→46・LLMO 49→50・Web制作 44→45・生成AI研修 35→36）**。AEO（最も薄い領域）狙い。港区南青山の BtoB PR・マーケティング会社（2010年2月 株式会社ベイニッチとして創業・2021年9月社名変更）。候補は WebSearch「アンサーエンジン最適化 AEO サービス」系の結果から ITreview の AEO カテゴリ（IDEA LLMO BOARD 掲載）を辿った。公式サイトを 11/21 に確認（Yahoo 検索は使っていない）
  - officialUrl `ideatech.jp`（slug `ideatech`）。根拠 `/service/x-questions/`（「X-Questions®」＝「ChatGPT・Perplexity への被引用率を高め…AEO特化サービス」。`/service/`（サービス一覧）に「Q&A型 AEO X-Questions®」として掲載＝BoostX のような独立LPではない）＝aeo／`/service/idea-llmo/`（IDEA LLMO™ BtoB向けLLMO戦略支援）＝llmo／`/service/idea-design/`（AI対策Webサイトの構築・運用）＝web-seisaku／`/service/idea-ai/`（生成AI実践研修 e-ラーニング全21コマ）＝ai-kenshu（自動判定の根拠はトップ → keep で差し替え）
  - reject: ai-kaihatsu（トップのメニュー名「AI研修・AI開発」のみ。IDEA AI のページは研修だけ）・naisei-shien（トップの紹介文のみ）・dx-consul（トップ）・rag（LLMO BOARD の FAQ の RAG 説明）・gyomu-jidoka（研修ページの受講者事例）
  - 料金: AEO・LLMO は金額なし。IDEA DESIGN の LP 10万円〜／小規模 30万円〜／コーポレート 50万円〜・初回分析 50万円・運用 月5万円〜（税別）と IDEA AI 330,000円/人（税込）が公開 → priceDisclosed true。実績はトップの「支援企業数 800社以上」（会社全体の件数と明記）。X-Questions の「被引用率3倍」等の効果値は載せていない
  - **`data/company-facts.json` に登録**（22社目）: 設立 2010年2月（ベイニッチとして創業・2021年9月社名変更）・代表取締役社長 石川 友夫・〒107-0062 東京都港区南青山2丁目11番17号 第一法規ビル3階 は `/info/company/`（11/21 確認）。資本金・従業員数は掲載なし。mentions は会社概要本文で LLMO・生成AI が true（AEO は会社概要に無い）
- 見送り（同じ調査で見た社）: ドットアンドノード（静岡・`/aio-geo-shindan/` とトップに AEO 表記なし。AEO はプレスリリースの用語解説のみ）、ipe（`/service/llmo/` に AEO なし）、Dr.AISEO（AEO 表記なし・11/20 と同じ）、デジタルアイデンティティ（`/service/seo/llmo/`）・メディアグロース（`/llmo-service/`）・グラッドキューブ（`llmoa.ai/consulting/`。10/30 と同じく AEO 表記なし）、プエンテ・Onono・アムール（既出）
- `--new` → keep・reject・facts → `--only` dry 差分0。全社一括 dry は実施せず
- 他セッションの未追跡記事があるため HEAD の worktree（/tmp/tox1121/wt）でビルド。precheck ✅ 218頁・計測リンク 0→0・`__next*.txt` 0。表示テキストの差分は新ページと一覧・件数・「その他の掲載企業」のみ。source `3eb0dc1` → deploy `e78994ef`

### 2026-11-22（12:00 成長ルーチン）バクリ・メディアリーチの冒頭（10日明け）
- **GSC（10/23〜11/19）**: `/company/bakuri/`「llmo対策プロ バクリ株式会社」1,745@4.9c0・「aio対策llmoバクリ株式会社」1,567@6.3c1・「llmo対策 バクリ株式会社 コンサルティング」46@10.7／`/company/mediareach/`「メディアリーチ」26@16.0・「株式会社メディアリーチ」23@17.2。11/13 以降の変更なし（git log で確認）
- **バクリ**: title「バクリ株式会社のAIO対策・LLMOコンサルティングとは｜料金 月額30万円〜・支援内容・事例」、h1・description（法人番号・「LLMO対策プロ」は公式に無い名称である旨を表で再確認）。表の順を サービス名→料金→支援内容→事業内容→所在地/法人番号→事例→特徴→ChatGPT広告→取引先→流れ に。追加＝料金プランの内訳（戦略設計・内部実装・外部施策・内製化）・トライアルは1ヶ月で完了／公式の「競合比較表」（CMO・広報視点・内部×外部・R&D保有・完全移植型。同社の自己評価と明記）／ChatGPT広告の運用支援（/gptlp/chatgpt-ad-lp.html：配信予算 月30万円〜目安・配信手数料 配信費の20%・最低3ヶ月・税別）／国税庁の法人番号指定 2022-06-27・2025-07-01 株式会社ニコラシステム吸収合併。公式の所在地は神宮前のまま（国税庁は 9/15 に新宿区納戸町へ変更）
- **メディアリーチ**: 冒頭に「会社の特定（同名の法人）」行（国税庁で「メディアリーチ」「メディア・リーチ」部分一致 1件のみ・指定 2021-12-14・英文社名 MEDIA REACH, Inc.・メディアレーダーとは別）、「DolphinX AIO の料金」行（dolphinx.jp/aio/pricing：ライト 3万・プロ 5万・ビジネス 10万円/月 税別・6ヶ月契約、12ヶ月で 2.7万/4.5万/8.5万円、初期0円・14日無料）。h1「株式会社メディアリーチとは｜…」・headline・description 更新、title は変えていない
- 競合: WebSearch（US）「LLMO対策プロ バクリ株式会社」は stock-sun の LLMO 対策記事（5社・バクリの掲載なし）・沖プロ「LLMOプロ」（別会社のプラン名）など。「LLMO対策プロ」をバクリのサービス名とする一次情報は見つからない
- HEAD の worktree（/tmp/g1122/tox-work/wt）でビルド。precheck ✅ 222頁・計測リンク 0→0・表示テキストの差分は2ページ・sitemap lastmod 2URL。source `3a051a2` → deploy `ba346acec`（12:21 push → 12:24 反映、本番 ?cb= で新 title・新行あり、旧 title・旧確認日 0件）

### 2026-11-24（朝）既定案：LiKG を company-facts に登録
- **`data/company-facts.json` に株式会社LiKGを登録**（23社目・11/23 宣言の既定案）: 公式トップ（`likg.co.jp/` の「会社概要」ブロック。`/company` は 404、`/about/` は代表メッセージ）を 11/24 に確認＝設立 2023年1月・資本金 100万円・代表取締役社長 近藤 光生・〒150-0021 東京都渋谷区恵比寿西2丁目4番8号ウィンド恵比寿ビル8F（公式は郵便番号を「1500021」と表記）。従業員数は掲載なし（空欄）。mentions はトップ本文で LLMO のみ true（AEO・GEO・AIO・生成AI は 0 件）。10/31 の記録と同じ値
- 表示の変化は `/company/likg/` の会社表に「設立」「代表者」行と「会社情報の出典」が出ただけ（資本金・所在地は画面に出ない作り）。JSON-LD の Organization に description（代表者名）が入る＝既存の登録社と同じ挙動
- 残りの未登録（W-ENDLESS・ウェスタナ・カンドウ・福岡ECサイト・アズ・マーケティング、and media・Cozies）は未変更
- 点検 C3（news-20261123-14/18/21「当サイトでは…」）は 11/20 の A/B 判断待ちと同型のため変更なし
- 他セッションの未追跡記事があるため HEAD の worktree（/tmp/tox1124/wt・作業後削除）でビルド。precheck ✅ 229頁・計測リンク 0→0・`__next*.txt` 0・表示テキストの差分は1ページ・sitemap 差分なし。source `e030a2f` → deploy `4ba94e1cb`（09:18 push → 09:24 反映・本番 ?cb= で設立/代表者行あり）。Indexing 1本（/company/likg/）

### 2026-11-25（朝）既定案A：「当サイトでは、…おすすめします」型をまとめて修正
- 11/20 の A/B（11/24 宣言・回答なし）の既定案 A を実行。ニュース記事の「企業・担当者が確認すること」欄で、読者への助言の頭に「当サイトでは、」が付いた文（「当サイトでは、〇〇を使っている企業は…ことをおすすめします」＝当サイトの利用体験と読める・点検 C3）から「当サイトでは、」だけを外した。文の残りは変えていない
- 数え方（追跡ファイルのみ・`/tmp/tox1125/scan.py`）：文中に「当サイトでは、」と「おすすめ／勧め」を含む文（定型の出典文「各社・各機関の公式発表を開いて内容を照合したうえで掲載しています」は除く）。before 98か所／24本（news-20261027-08・20261118-14〜20261124-18）→ after 0。本番 HTML の同型 196→0（本文と RSC で2回出る）
- 残した「当サイトでは」：出典の定型文、「当サイトでは考えます」等の見解文（ai-era-security・leak-news-2026・php2shell・nextjs-static-site-security）、news-20261102-14/18 の「…を当サイトでは勧めます（当サイトの見解）」2件（見解と明記・利用体験と読めない）、news-20261106-08「記事本文を開けなかった」
- news-20261124-21・20261125-08 は同型なし（「…確かめてください」型）。xnews/README.md の文体指定に「当サイトでは〜」が残っている（生成側は未変更）
- 他セッションの未追跡記事があるため HEAD の worktree（/tmp/tox1125/wt）でビルド。precheck ✅ 233頁・計測リンク 0→0・`__next*.txt` 0・表示テキストの差分は24ページのみ。source `cd6293f` → deploy `cfd673a54`

### 2026-11-26（朝）料金欄の出典照合：デジライズ
- 料金欄の数字が出典ページに無い社を、priceDisclosed true の50社で機械照合（priceSource を curl・priceNote の数字が本文に無いもの）→ 9社が該当（AI Native・デジライズ・MBSD・課題解決プラットフォーム・フューチャースタンダード・LiKG・ウェスタナ・アズ・マーケティング・IDEATECH）。AI Native 以外の多くは別ページの値を併記しているための見かけの不一致の可能性が高い（未精査）
- **デジライズ**: 旧値「月額約2.3万円 × 6ヶ月（実質14万円」（10/2 の `/business/reskilling/`。キャッシュには助成金プランの記載あり）は 11/26 の同ページに無く、現行は AI WORKS 365 が「人数・契約期間・支援範囲に応じて見積り」。料金は `/business/ai-academy/`（AX人材養成講座）に公開：受講料 1名24万円（税別・10名から・6か月）、人材開発支援助成金で実質 9万円（中小）・14万円（大企業）。priceNote・priceSource を service-facts と category-keep の facts の両方に書き、確認日を priceNote 末尾に付けた（checkedAt は実績欄と共用なので未変更）。priceDisclosed は true のまま＝件数・集計は不変。`--rescore --dry --only デジライズ` 差分0
- HEAD の worktree（/tmp/tox1126/wt）でビルド。precheck ✅ 235頁・計測リンク 0→0。表示テキストの差分は `/company/digirise/` のみ。source `e3a6ac0` → deploy `95d4a8023`（09:24 push → 09:45 反映・約21分・空コミット不要。本番 ?cb= で新表記あり・旧「2.3万円」0件）

### 2026-11-26（12:00 成長ルーチン）cantik の冒頭：「AI creator 合同会社CANTIK」とは別法人
- **GSC（11/10〜11/23）**: `/company/cantik/`「ai creator 合同会社cantik」68@8.2・クリック0（このクエリのみ）。11/18 の新規追加以降の変更なし（git log で確認）・title 変更履歴なし
- **検索意図の正体**: 2026-11-23 公開の MV「嘘クセェんだよ / 溝口UG」（チバニャンの波動チャンネル）の説明欄「映像 : AI creator 合同会社CANTIK」（YouTube @CANTIK_GDGS）。公式 `cantik-hp.vercel.app`（© 合同会社CANTIK・AI×人力の映像制作/システム開発・代表 飯野 貴遥・川崎市麻生区高石3-10-12）と国税庁（合同会社ＣＡＮＴＩＫ・チャンティック・6020003022298・2022-08-26 指定・多摩区から2回移転）で確認＝**当サイト掲載の株式会社cantik（相模原・2021001076959・フリガナ チャンティ）とは別法人**。「cantik」を含む商号は国税庁で12件。cantik.co.jp に「AI Creator」の表記なし
- company-summary を新設（checkedAt 11-26・ldWebPage）。title「株式会社cantik（チャンティ）とは｜相模原のHP制作・AI検索対策の料金と「合同会社CANTIK」との違い」、h1・description・headline・5行（合同会社CANTIKとの違い／事業内容／ラクラクAI検索対策の料金 9,800・19,800円 税別・初期0円・1年契約／会社概要／法人番号・インボイス番号一致）。**合同会社CANTIK を当サイトの掲載企業としては扱っていない**（区別のための行のみ）。service-facts・category-keep は未変更
- 競合比較: WebSearch は US 結果のみで、日本の上位は取れず（YouTube の MV 以外に合同会社CANTIK の記載なし）
- HEAD の worktree（/tmp/g1126/to-x-ai-work/wt）でビルド。precheck ✅ 235頁・計測リンク 0→0・`__next*.txt` 0・表示テキストの差分は `/company/cantik/` のみ・sitemap lastmod 1URL。source `233c41d` → deploy `2724f4984`（12:23 push）
- title 変更: `/company/cantik/`（11/26）→ 12/3 まで title を変えない

### 2026-11-27（朝）料金欄の出典照合（続き）：課題解決プラットフォーム・フューチャースタンダード
- 11/26 の機械照合 9社のうち未対応7社（MBSD・課題解決プラットフォーム・フューチャースタンダード・LiKG・ウェスタナ・アズ・マーケティング・IDEATECH）から確認日の古い2社を公式で照合（11/27 curl）
- **課題解決プラットフォーム（実際に食い違い）**: `/aio/` の LLMO・AIO 料金（30万/50万円・初期15万円〜・最低6か月・税抜）は一致。`/ai-development/` は「業務自動化ミニ開発 30万円〜・AI組込み開発 80万円〜」が無くなり、業務改善AI「一緒に作る」月30万円（税抜・最低3か月・以降1か月単位・AI利用料は別）／「開発を任せる」個別見積もりに。`/ai-training/` は「研修は単体ではお受けしていません」（11/11 から）。service-facts・category-keep の priceNote を差し替え（確認日つき・priceDisclosed true のまま）。company-summary も、業務改善AIの料金行、AI研修行の「下部の料金欄は旧記載」の注記削除、`/company/` から消えた料金目安を `/shobai-ai/`（MEO 月49,800/59,800円・初期15万円・最低期間なし・税抜）と `/video/`（運用 月30万円〜・税抜）の2行に、事業内容の表記・受付時間 9:00〜18:00 を現行に。checkedAt 11-27。title・h1 は不変
- **フューチャースタンダード（見かけの不一致）**: Smart Rounds 660万円・年次33万円（税込）は priceSource と一致。交通量調査おまかせパック 55万円/台（税込）は別ページ `/business/ai/products/traffic-volume-survey-ai-camera-entrusted-pack` の値で、同ページでも一致 → priceNote にそのページと確認日を追記しただけ
- ⚠️ 判断待ち（未変更）: 課題解決プラットフォームの ai-kenshu 領域（根拠 `/ai-training/` が研修を単体で受けないと明記。外すと領域の社数・/data/ が変わる）
- `--rescore --dry --only` 2社とも差分0。「当サイトでは、…おすすめ」再発チェック：追跡ファイルで news-20261122-21（draft・11/25 18時の xnews コミットで追加）に3か所 → 「当サイトでは、」を外した（本番未公開）。公開中の HTML は news-20261102-14/18 の見解明記2件のみ（11/25 から残置）
- HEAD の worktree（/tmp/tox1127/wt）でビルド。precheck ✅ 235頁・計測リンク 0→0。表示テキストの差分は `/company/0120/`・`/company/futurestandard/` のみ・sitemap lastmod 1URL。source `bb509fe` → deploy `a8a061ff3`（09:59 push → 10:09 反映）。Indexing 2本 200

### 2026-11-28（朝）料金欄の出典照合（続き）：MBSD・LiKG
- 11/26 の機械照合の未対応5社（MBSD・LiKG・ウェスタナ・アズ・マーケティング・IDEATECH）から確認日の古い2社（MBSD 10/10・LiKG 10/31）を公式で照合（11/28 curl）。**2社とも値は一致＝見かけの不一致**（別ページの金額を併記していた）
- **MBSD**: `jpsec.ai/e-learning/`（概論 50,000円/人・エンジニア向け 150,000円/人・税別）、`jpsec.ai/training/`（《実践》ハンズオン 600,000円/名・税別・2日間・定員12名）、`jpsec.ai/ai-agent-training/`（600,000円/名・税別）で一致。`/solutions/ai/` に AIシステム診断の金額なしも一致 → priceNote に掲載ページと確認日を追記
- **LiKG**: `/service/llmo-consulting/`（10万円〜・30万円〜・5万円/1記事 +税）、`/service/website-production/`（30万・120万・200万円〜・税表記なし）で一致 → priceNote に掲載ページと確認日を追記
- service-facts・category-keep の両方。`--rescore --dry --only` 2社とも差分0（checkedAt のみ）。priceDisclosed 不変
- 「当サイトでは…おすすめ／勧め」再発チェック（文単位・content 全体＋deploy の HTML）：新規 0。残るのは news-20261102-14/18 の見解明記2件のみ（11/25 から残置）
- HEAD の worktree（/tmp/tox1128/wt）でビルド。precheck ✅ 235頁・計測リンク 0→0。表示テキストの差分は `/company/mbsd/`・`/company/likg/` のみ・sitemap 差分なし。source `469dcca` → deploy `9842ab387`（10:00 push）

### 2026-11-29（朝）ウェスタナを company-facts に登録・料金欄の出典照合
- 料金欄の機械照合で未対応だった社と company-facts 未登録の社が重なる **ウェスタナ** を公式で照合（11/29 curl）
- **company-facts に登録（24社目）**: 設立 2019年6月28日（公式表記は「令和元年（2019年）6月28日」）・代表者 井上 勝典・〒658-0032 神戸市東灘区向洋町中6-9 神戸ファッションマート7F は `/about/`。資本金・従業員数は掲載なし。mentions は `/about/` 本文で AEO・生成AI が true（AIO はナビ・フッターのみ）。国税庁 7140001114134 の所在地（同ビル7Ｆ）と一致
- **料金欄（見かけの不一致）**: AIコンサル 月10万円〜（税別）は priceSource、AI顧問 月50,000円は `/ai/ai-komon/`、AI開発 10万/50万円〜は `/ai/development/`、nanopico 月7,000円は `/ai/nanopico/`、HP制作 50万円〜は `/web-marketing/` で一致 → priceNote に掲載ページと確認日を追記、AIコンサルに「最低契約期間6か月」を追記
- **実績（実際に食い違い）**: `/ai/` の AIゼロイチセミナー「延べ950社・1,400名超」→ 現行「延べ990社・1,500名超」に。service-facts・category-keep の両方。company-summary の「事業内容」行を `/about/` の現行の区分（AIシステム開発／AIコンサル／AI×ウェブマーケ／AI教育／創業以来の業務）に書き直し checkedAt 11-29。他の行（料金・所在地・法人番号）は一致
- `--rescore --dry --only ウェスタナ` 差分0。残りの未登録（W-ENDLESS・カンドウ・福岡ECサイト・アズ・マーケティング、and media・Cozies）は未変更。「当サイトでは…おすすめ」同型（11/20 の A/B）は未変更
- HEAD の worktree（/tmp/tox1129/wt・作業後削除）でビルド。precheck ✅ 235頁・計測リンク 0→0。表示テキストの差分は `/company/westana/` と、更新日の表示が変わったトップ・/data/・ウェスタナの9領域ページ（sitemap lastmod 12URL）。source `ae08db2` → deploy `d819eb66f`（09:24 push → 09:44 反映・本番 ?cb= で「990社」2件・旧「950社」「1,400名」0件・設立/代表者行あり）。Indexing は枠切れ（0/55）のため sitemap 再送

### 2026-11-30（朝）W-ENDLESS を company-facts に登録・料金欄を現行プランに
- **company-facts に登録（25社目）**: 設立 2014年12月24日・資本金 9,000,000円・従業員 74名（2025年11月時点）・代表取締役 平峯 翔一・〒550-0013 大阪市西区新町1丁目4番24号 大阪四ツ橋新町ビル7階 は `/company/`（11/30 curl）。mentions は会社情報の本文に該当語なし（LLMO はナビのみ）で全 false。国税庁は 3010401178126「株式会社Ｗ‐ＥＮＤＬＥＳＳ」（所在地一致）。この法人は 2023-10-30 指定の旧 ＭＣＰ２１→Ｗグループで、2025-02-01 に旧 株式会社Ｗ－ＥＮＤＬＥＳＳ（9120001187997・2015-10-05 指定・合併で閉鎖）を吸収合併し商号を継いだ。公式の設立日は旧法人側の日付とみられるが、公式表記のまま載せた
- **料金欄（実際に食い違い）**: 根拠の `/blog/servicelist/llmo-consulting/` は `/service/llmo-consulting/` へ 301 で、ページが作り替わっていた。現行は LLMO無料診断・トライアル 3ヶ月30万円（一括）・コンサル 月額30万円〜・運用代行 月額50万円〜で、旧 priceNote の「LLMO診断プラン 15万円」「最短3ヶ月」「FAQ の6か月・SEO＋LLMO 月80万円」「税別」はいずれも無い → priceNote を現行値に書き直し（税込・税別の記載なし／掲載ページと確認日）、priceSource と llmo の根拠を新URLに（category-keep・service-facts の両方）。`--rescore --dry --only W-ENDLESS` 差分0
- ⚠️ **AEO の根拠が消えた**: 新ページ・トップ・`/service/` のいずれにも「AEO」の語がない（11/30 確認）。AEO から外すと AEO 46→45 社になるため判断待ちとして aeo の根拠（旧URL）は未変更
- HEAD の worktree（/tmp/tox1130/wt）でビルド。precheck ✅ 235頁・計測リンク 0→0。表示テキストの差分は `/company/w-endless/` のみ。source `52d3ca8` → deploy `98ef5c6b4`（09:28 push → 09:54 反映・本番 ?cb= で代表者・設立・「LLMO無料診断」あり、旧「LLMO診断プラン 15万円」「月額80万円」「いずれも税別」0件・sitemap 235）。Indexing は枠切れ（0/55）のため sitemap 再送（成功1）

### 2026-12-01（夕）書き写しページ点検（thin-audit）🚨 → 会社ページ64頁を noindex
- 新ルーチン thin-audit（~/.openclaw/workspace/thin-audit/・毎朝6:20）で company/ 型が中央値224字（300字未満）＝🚨。127頁を全数測定し 300字未満 64頁を `data/company-noindex.json` に列挙 → `app/company/[slug]/page.tsx` で robots noindex,follow・`scripts/generate-sitemap.mjs` で sitemap から除外（sitemap 234→171）。ページ・内部リンクは残す
- company-facts 登録や事業内容の答えを足して300字以上になった会社は、company-noindex.json から外す（翌朝の点検で確認）
- out: company 127・noindex 64・不一致0・precheck 全項目OK。source c1baf89・deploy f480fb95d

### 2026-12-02（朝）FRONTEO を company-facts に登録 → noindex から外す（127頁中 index 64頁）
- 対象選び：12/1 の noindex 64社を、12/1 の物差し（thin_audit.py の page_segments を deploy 済み HTML の company 127頁に当て、127頁の3割＝38頁以上に出る文を共通文として除く。測定スクリプト `/tmp/tox1202/measure.py`）で測り直し、300字に最も近く company-facts 未登録の **fronteo（299字）** を選んだ（次点 coomil 291・exawizards 285・lany 283。ecmarketing 289 は登録済み）
- **company-facts に登録（27社目）**: 公式 `https://www.fronteo.com/corporate/overview/`（12/2 curl）＝設立 2003年8月8日・資本金 915,057千円（2026年6月30日時点 連結）・従業員 272名（2026年3月31日時点 連結）・東証グロース（証券コード 2158）・代表取締役社長 守本 正宏・東京都港区港南2-12-23 明産高浜ビル（受付8階）。mentions は企業概要の本文で AEO・LLMO・GEO・AIO・生成AI すべて 0件で全 false。国税庁 1010401051219「株式会社ＦＲＯＮＴＥＯ」所在地 港区港南２丁目１２番２３号 で一致
- 固有本文 299→391字 → `data/company-noindex.json` から fronteo を外した（64→63）。out の照合：noindex 63・リストとの不一致0・300字未満で index のページ0・表示テキストの差分は `/company/fronteo/` のみ・sitemap 171→172（追加は /company/fronteo/ のみ）
- HEAD の worktree（/tmp/tox1202/wt）でビルド。precheck ✅ 全項目OK（235頁・noindex 63）。source `633c4ed` → deploy `a982b1a35`（09:25 push → CF ビルドが約31分待ちで 09:56 反映）。本番 ?cb= で /company/fronteo/ に robots 指定なし（index）・設立/従業員数/上場/代表者の行あり、sitemap 172（fronteo 1件）、noindex 側（例 admano）は noindex,follow のまま
- 次の候補（300字まで残り少ない順・company-facts 未登録）: coomil 291・exawizards 285・lany 283・idealroute 282・bankluck-japan 276

### 2026-12-03（朝）クーミル を company-facts に登録 → noindex から外す（127頁中 index 65頁）
- 対象：12/2 の次点 coomil（291字）。測定は 12/2 と同じ物差し（thin_audit.py の page_segments・127頁の3割＝38頁以上に出る文を除く）。/tmp/tox1202 が消えていたので `/tmp/tox1203/measure.py` を作り直し、deploy 済み HTML で fronteo 391・coomil 291・exawizards 285・lany 283 と 12/2 の値を再現してから使った
- **company-facts に登録（28社目）**: 公式 `https://coomil.co.jp/company`（12/3 curl）＝設立 2021年7月・資本金 5,000,000円・代表取締役 馬鳥 亮佑・本社 東京都新宿区西新宿6-10-1 新宿オークシティ日土地西新宿ビル 8F。従業員数は公式が「15名体制（社員＋専属パートナー）」でパートナー込みのため employees は空欄。上場の記載なし。mentions（fetch-company-facts.py と同じ会社概要ページ全文・大小区別なし）＝LLMO・AIO・生成AI true／AEO・GEO false。国税庁 1012403004947「クーミル株式会社」所在地 新宿区西新宿６丁目１０番１号新宿オークシティ日土地西新宿ビル８階 で一致（公式の登録番号 T1012403004947 と同じ）
- 固有本文 291→324字 → company-noindex.json から coomil を外した（63→62）。out の照合：noindex 62・300字未満で index 0・表示テキストの差分は `/company/coomil/` のみ・sitemap 172→173（追加は /company/coomil/ のみ）
- HEAD の worktree（/tmp/tox1203/wt）でビルド。precheck ✅ 全項目OK（235頁・noindex 62）。source `0d136bc` → deploy `7cd2a313d`（09:21 push → 09:38 までに反映）。本番 ?cb= で /company/coomil/ に robots 指定なし（index）・設立/代表者の行あり、sitemap 173（coomil 1件）、exawizards は noindex,follow のまま
- 次の候補（company-facts 未登録・300字まで残り少ない順）: exawizards 285・lany 283・idealroute 282・bankluck-japan 276

### 2026-12-05 朝ルーチン: W-ENDLESS を AEO 対策から外す（11/30 宣言の既定案・46→45社）
- 公式を今日 curl: トップ・`/service/`・`/service/llmo-consulting/`（旧根拠 `/blog/servicelist/llmo-consulting/` は同ページへ 301）いずれも 200・HTML に「AEO」「アンサーエンジン」0件（11/30 と同じ）→ **AEO から外す**。会社ページ・LLMO は残す
- `category-keep.json` から aeo を削除・`category-reject.json` に aeo を理由つきで追加・`service-facts.json` の categories を llmo のみに。`--rescore --dry --only W-ENDLESS` 差分0
- 件数は全て自動（手書きの「46社」なし）: /category/aeo/ title・本文 46→45社・領域3つ以内 23→22／トップ・/data/ の集計（1領域 10→11社・2領域 17→16社 等）／AEO の会社ページ45頁の「同じ領域を掲げている企業 AEO対策（45社）」／/company/w-endless/ は「掲げている領域は1つ（LLMO対策）」＝専業表示に変わった。表示テキストの差分は53頁、sitemap は173のまま（追加・削除なし）
- HEAD の worktree（/tmp/tox1205/wt）でビルド。precheck ✅ 全項目OK（noindex 62）。source `953380d` → deploy `a2fee98b8`＋`332941f71`（1本目で `git add -u` にしたため新規の layout チャンク・buildManifest が漏れ、2本目で追加。**deploy リポは rsync 後に新規ファイルも add すること**）。09:24 push → 本番反映 10:07（約43分）。本番 ?cb=: /category/aeo/「45社」あり・「46社」0件・W-ENDLESS 0件／トップ「AEO対策 45社」／/company/w-endless/ 200・robots 指定なし・領域「LLMO対策」のみ／sitemap 173

### 2026-12-06（朝）エクサウィザーズ を company-facts に登録 → noindex から外す（127頁中 index 66頁）
- 対象：12/3 の次点 exawizards（285字）。測定は `/tmp/tox1203/measure.py`（12/3 と同じ物差し）
- **company-facts に登録（29社目）**: 公式 `https://exawizards.com/company/`（12/6 curl・UA 指定なし）＝設立 2016年2月・資本金 52億円（2026年6月末時点）・従業員数 659名（2026年6月末時点）・代表取締役社長CEO 春田 真・〒108-0023 東京都港区芝浦4丁目2−8 住友不動産三田ファーストビル5階。上場（東証グロース・証券コード 4259）は `/ir/stock/overview/` にあるが、ページの出典表示が infoPageUrl 1本のため listing は入れていない。mentions（fetch-company-facts.py と同じ会社概要ページ全文）＝生成AI のみ true（ただし一致はグループ会社 Exa Enterprise AI の事業内容）
- 料金：`/exabase/`（→ `/exabase/services/` に転送）は 12/6 も「料金、導入に関するご相談はこちらからお問い合わせ」＝非公開のまま。service-facts は未変更
- 固有本文 285→343字 → company-noindex.json から外した（62→61）。out：noindex 61・300字未満で index 0・sitemap 173→174
- HEAD の worktree（/tmp/tox1206/wt）でビルド。precheck ✅ 全項目OK（235頁・noindex 61）。source `ddf7ee5` → deploy `3f9371fcb`（09:24 push → 09:33 反映）。本番 ?cb=：/company/exawizards/ に noindex なし・設立/従業員数/代表者の行あり、sitemap 174（exawizards 1件）、lany は noindex,follow のまま。Indexing 1本 200
- trust-audit 12/6 C3「監修者」（/company/f-innovations/）は誤検知：QUERYA（querya.jp・12/6 curl 200）の「統括責任者・監修者 木ノ根 雄志」を出典つきで紹介した文で、当サイトの監修表示ではない。変更なし
- 次の候補（company-facts 未登録・300字まで残り少ない順）: lany 283・idealroute 282・bankluck-japan 276

### 2026-12-07（朝）LANY・アイディルート を company-facts に登録 → noindex から外す（127頁中 index 68頁）
- 対象：12/6 の次点 lany（283字）・idealroute（282字）。測定は `/tmp/tox1203/measure.py`（12/3 と同じ物差し）
- **company-facts に登録（30・31社目）**（12/7 curl・UA 指定なし）: LANY `https://www.lany.co.jp/company`＝設立 2020年10月9日・資本金 10,000,000円・代表取締役 竹内 渓太・東京都渋谷区千駄ヶ谷5-27-5 リンクスクエア新宿16F WeWork内（従業員数・上場の記載なし）。mentions（fetch-company-facts.py の flatten＋同じ判定）＝LLMO のみ true（一致はページ共通メニューの「LLMOコンサルティング」等）。アイディルート `https://idealroute.jp/company/about/`＝設立 2016年4月1日・資本金 7,300万円・従業員数 170名（2026年4月1日現在）・代表取締役社長 金内 忍・東京都千代田区神田須田町1-3-33 Bizflex神田12F。mentions 全 false。国税庁の照合は未実施
- 固有本文 lany 283→319・idealroute 282→340 → company-noindex.json から外した（61→59）。out：noindex 59・300字未満で index 0・表示テキストの差分は2頁のみ・sitemap 174→176
- HEAD の worktree（/tmp/tox1207/wt）でビルド（共通ロック下）。precheck ✅ 全項目OK（235頁・noindex 59）。source `d2fc67d` → deploy `fc911637c`（09:19 push → 09:20 反映）。本番 ?cb=：2頁とも robots 指定なし・設立/代表者の行あり、sitemap 176、bankluck-japan は noindex,follow のまま。Indexing は枠切れ（0/55）→ sitemap 再送信
- 次の候補（company-facts 未登録・300字まで残り少ない順）: bankluck-japan 276・bozup 271・makutane / citadel-ai / chillstack 270

### 2026-12-08（朝）ChillStack を company-facts に登録 → noindex から外す（127頁中 index 69頁）
- 指示の bankluck-japan（276字）・bozup（271字）は **company-facts 登録済み**（BLJ 11/17・BOZUP 11/12。12/7 の「未登録」は誤り）。公式会社概要（12/8 curl）も 社名・設立・所在地・代表のみで資本金・従業員数の記載なし＝company-facts では300字に届かない → 未登録の次点 **chillstack（270字）** を対象にした（makutane 270 も登録済み）
- **company-facts に登録（32社目）**: 公式 `https://chillstack.com/company`（12/8 curl・UA 指定なし）＝創業 2018年11月・代表取締役 CEO 伊東 道明・〒151-0051 東京都渋谷区千駄ヶ谷5丁目18番20号 代々木フォレストビル 2F（資本金・従業員数・上場の記載なし）。mentions（flatten＋同じ判定）全 false。国税庁の照合は未実施
- 固有本文 270→312字（測定 `/tmp/tox1208/measure.py`＝page_segments・127頁の3割以上に出る文を除外・空白込み）→ noindex 59→58。out：noindex 58・リストとの不一致0・表示テキストの差分は `/company/chillstack/` のみ・sitemap 176→177
- HEAD の worktree（/tmp/tox1208/wt）でビルド（共通ロック下）。precheck ✅ 全項目OK。source `ae81dd7` → deploy `11c0e8093`（09:25 push → 09:38 反映）。本番 ?cb=：robots 指定なし・設立/代表者の行あり、sitemap 177、citadel-ai は noindex,follow のまま。Indexing 枠切れ（0/55）→ sitemap 再送信 204
- 次の候補（company-facts 未登録・300字まで残り少ない順）: citadel-ai 270・alivecast 265・avilen 257。登録済みで300字未満の ecmarketing 289・bankluck-japan 276・bozup 271・makutane 270 は company-facts では上がらない（事業内容の答え＝company-summary は title が変わるので判断待ち）

### 2026-12-09（朝）Citadel AI を company-facts に登録 → noindex から外す（127頁中 index 70頁）
- **company-facts に登録（33社目）**: 公式 `https://citadel-ai.com/ja/company/`（12/9 curl・UA 指定なし）＝設立 2020年12月10日・代表取締役 小林裕宜・本社 東京都文京区（資本金・従業員数・上場の記載なし）。mentions（flatten＋同じ判定）＝生成AI のみ true（会社紹介本文「NEDO事業における『生成AI実践ガイドと企業事例集』」・製品説明 Citadel Radar）。国税庁の照合は未実施
- 固有本文 270→307字（`/tmp/tox1209/measure.py`）→ noindex 58→57。out：表示テキストの差分は `/company/citadel-ai/` のみ・sitemap 177→178
- HEAD の worktree（/tmp/tox1209/wt）でビルド（共通ロック下）。precheck ✅ 全項目OK。source `1fd7b7d` → deploy `d1f679b6f`（09:18 push → 09:21 反映）。本番 ?cb=：robots 指定なし・設立/代表者の行あり、sitemap 178、alivecast は noindex,follow のまま。Indexing は 429 → sitemap 再送信
- 次の候補（company-facts 未登録・300字まで残り少ない順）: alivecast 265・avilen 257・deloitte 255

### 2026-12-10（朝）AliveCast・AVILEN を company-facts に登録 → noindex から外す（127頁中 index 72頁）
- **company-facts に登録（34・35社目）**（12/10 curl・UA 指定なし）: AliveCast `https://alivecast.co.jp/page/company.html`＝設立 2005年8月17日・資本金 500万円・代表取締役 中村 理・〒812-0014 福岡県福岡市博多区比恵町1-18 東カン福岡第二ビル3F。mentions（flatten＋同じ判定）＝AEO のみ true（一致はページ共通メニュー「AEO対応」）。AVILEN `https://avilen.jp/company/profile/`（avilen.co.jp から 301）＝東証グロース（証券コード 5591）・代表取締役 高橋 光太郎・従業員 連結86名（2026年9月末時点・アルバイト除く）・〒103-0002 東京都中央区日本橋馬喰町2-3-3 秋葉原ファーストスクエア9階（設立・資本金の記載なし）。mentions＝生成AI のみ true（事業内容「生成AI等をはじめとした…」）。国税庁の照合は未実施
- 固有本文 alivecast 265→300（ちょうど閾値。thin_audit は 300字「未満」が対象）・avilen 257→340（`/tmp/tox1210/measure.py`）→ noindex 57→55。out：sitemap 178→180（追加は2頁のみ）・index.html 一覧は deploy と同一
- HEAD の worktree（/tmp/tox1210/wt）でビルド（共通ロック下）。precheck ✅ 全項目OK（235頁・noindex 55）。source `6f50148` → deploy `c7adeb354`（約3分で反映）。本番 ?cb=：2頁とも robots 指定なし・設立/上場/従業員数/代表者の行あり、sitemap 180、deloitte は noindex,follow のまま。Indexing 枠切れ（0/55）→ sitemap 再送信
- 次の候補（company-facts 未登録・300字まで残り少ない順）: deloitte 255。alivecast は 300 ちょうどなので、ページ共通文の変更で 300 を割ったら翌朝の点検で再び noindex 候補になる

### 2026-12-11（朝）デロイト トーマツ を company-facts に登録 → noindex から外す（127頁中 index 73頁）
- **company-facts に登録（36社目）**: 公式 `https://www.deloitte.com/jp/ja/about/group/deloitte-tohmatsu-llc.html`（12/11 curl・UA 指定なし・200）の「法人概要」＝発足年月 2025年12月・代表執行役 長川 知太郎／代表執行役 鹿山 真吾・人員数（子会社含む）約12,000名。founded は「2025年12月（発足）」、employees は「約12,000名（人員数・子会社含む）」と公式の語を併記。拠点は複数（丸の内二重橋ビルディングほか）で本社の表記がないため hq は入れていない。資本金・上場の記載なし。mentions（fetch-company-facts.py の flatten＋同じ判定）全 false。国税庁の照合は未実施
- 固有本文 255→330字（`/tmp/tox1210/measure.py`）→ noindex 55→54。out：表示テキストの差分は `/company/deloitte/` のみ・sitemap 181→182（追加は deloitte のみ）
- HEAD の worktree（/tmp/tox1211/wt）でビルド（共通ロック下）。precheck ✅ 全項目OK（236頁・noindex 54）。source `5a88a13` → deploy `40c2387b9`（10:19 push → 10:25 反映。直後に news 10時の deploy `29d7f40a2` が重なったが deloitte の変更は残っている）。本番 ?cb=：robots 指定なし・設立/従業員数/代表者の行あり、sitemap 183（deloitte 1件）。Indexing 1本 200
- 次の候補（company-facts 未登録・300字まで残り少ない順）: shift-ai 255・gixo 254・lightblue-tech 253。登録済みで300字未満の ecmarketing 289・bankluck-japan 276・bozup 271・makutane 270 は判断待ち（要約表追加 A／noindex のまま B）

### 2026-12-12（朝）ギックス を company-facts に登録 → noindex から外す（127頁中 index 74頁）／SHIFT AI・Lightblue は登録のみ
- **company-facts に登録（37〜39社目）**（12/12 curl・UA 指定なし・すべて 200）: SHIFT AI `https://shift-ai.co.jp/corp/company/`（/company から 301）＝設立 2022年03月18日・資本金 8,300万(資本準備金含む)・代表 木内 翔大・〒150-0002 東京都渋谷区渋谷2丁目24-12 渋谷スクランブルスクエア（従業員数・上場の記載なし）。mentions（flatten＋同じ判定）＝生成AI のみ true（代表が「一般社団法人生成AI活用普及協会（GUGA）」協議員という本文）。ギックス `https://www.gixo.jp/company/`＝設立 2012年12月12日・資本金 292,867千円（2026年9月末時点）・東証グロース（証券コード 9219）・代表取締役CEO 網野 知博・代表取締役COO 花谷 慎太郎・〒108-0073 東京都港区三田1-4-28 三田国際ビル 11F。mentions 全 false。Lightblue `https://www.lightblue-tech.com/about/`＝設立日 2018年1月・資本金 79,252,819円・従業員数 38名（時点の記載なし）・代表取締役 園田 亜斗夢・〒100-0004 東京都千代田区大手町1-7-2 東京サンケイビル 17階。mentions 全 false。国税庁の照合は未実施。fetch-company-facts.py は偽 UA を使うため実行せず、手で登録
- 固有本文（`/tmp/tox1212/measure.py`＝12/10 と同じ物差し）: gixo 254→338・shift-ai 255→289・lightblue-tech 253→295。**300字に届いたのは gixo のみ** → company-noindex.json から gixo だけを外した（54→53）。shift-ai・lightblue-tech は表示に出るのが 設立・代表者（＋従業員数）だけで300字未満のため noindex のまま（水増しはしない）
- HEAD の worktree（/tmp/tox1212/wt）でビルド（共通ロック下）。precheck ✅ 全項目OK（noindex 53）。表示テキストの差分は company 3頁のみ・sitemap 187→188（追加は /company/gixo/ のみ）。source `3085b28`・`9f5719e` → deploy `ff1ce8a2d`
- 300字未満4社（ecmarketing 289・bankluck-japan 276・bozup 271・makutane 270）は既定案B＝noindex のまま（変更なし・記録のみ。12/11 宣言 1580754177187909674）
- 次の候補（company-facts 未登録・300字まで残り少ない順）: skillupai 237・fabercompany 235。登録済みで300字未満は ecmarketing 289・shift-ai 289・lightblue-tech 295・bankluck-japan 276・bozup 271・makutane 270

### 2026-12-13（朝）Beyont（スキルアップAI）を company-facts に登録 → noindex から外す（127頁中 index 75頁）
- **company-facts に登録（40社目）**: 公式 `https://beyont.jp/company/outline/`（www.skillupai.com/company/ から 301・12/13 curl・UA 指定なし・200）＝設立 2018年5月1日・資本金 1億2,300万円（資本準備金含む）・役員・社員数（連結）96名（2026年12月現在）・代表取締役社長兼CEO 田原 眞一・〒101-0051 東京都千代田区神田神保町2丁目40-5。上場は `https://beyont.jp/ir/stock/situation/`（株式基本情報）＝東京証券取引所 グロース市場・証券コード 674A。mentions（flatten＋同じ判定・会社概要ページ）全 false。国税庁の照合は未実施。fetch-company-facts.py は偽 UA のため実行せず手で登録
- 固有本文 skillupai 237→328字（`/tmp/tox1213/measure.py`＝12/10 と同じ物差し）→ company-noindex.json から外した（53→52）。out：表示テキストの差分は `/company/skillupai/` のみ・sitemap 192→193・計測リンク 0→0
- ⚠️ 物差しの副作用: facts 登録が39頁になり、ラベル「会社情報の出典：」が127頁の30%（38.1）を超えて共通文扱いになった → facts 登録済みの全社が一律 −8字。index 中の alivecast 300→292・tabilife 307→299・citadel-ai 307→299 が300字を割る（ページの中身は不変）。翌朝の点検で noindex 候補に出る見込み＝判断待ち（物差しの問題として index 維持 A／noindex に戻す B）
- HEAD の worktree（/tmp/tox1213/wt）でビルド（共通ロック下）。precheck ✅ 全項目OK（245頁・noindex 52）。source `b68cc3d` → deploy `52585e1f9`（09:28 push → 09:42 反映）。本番 ?cb=：robots 指定なし・674A の行あり、sitemap 193（skillupai 1件）、fabercompany は noindex,follow のまま。Indexing 枠切れ（0/55）→ sitemap 再送信
- 次の候補（company-facts 未登録・300字まで残り少ない順）: fabercompany 235・karakuri 231・primenumber 227・pkshatech 226（上場社は上場・従業員の行で +80 前後が見込める）

### 2026-12-14（朝）PKSHA Technology を company-facts に登録 → noindex から外す（127頁中 index 76頁）
- 12/13 の次候補4社（fabercompany 235・karakuri 231・primenumber 227・pkshatech 226）のうち、上場社で公式に載る項目が多い pkshatech を選んだ
- **company-facts に登録（41社目）**（12/14 curl・UA 指定なし・すべて 200）: 会社概要 `https://www.pkshatech.com/company/about/`＝代表者 代表取締役 上野山 勝也・所在地 〒113-0033 東京都文京区本郷 2-35-10 本郷瀬川ビル 4F（設立・資本金・従業員数の記載なし）。設立は沿革 `/company/history/`「2012年10月 … 株式会社AppReSearchを設立」→ founded「2012年10月（株式会社AppReSearchとして設立）」。上場は `/ir/stock/`「証券コード 3993 上場証券取引所 東京証券取引所プライム」（`/ir/faq/` に 2024年9月27日プライム市場へ変更）。従業員数は公式の会社概要・IR 頁に見当たらず入れていない。mentions（flatten＋同じ判定・会社概要ページ）全 false。国税庁の照合は未実施。fetch-company-facts.py は偽 UA のため実行せず手で登録
- 固有本文 pkshatech 226→303字（`/tmp/tox1214/measure.py`＝12/10 と同じ物差し）→ company-noindex.json から外した（52→51）。他社の値は不変（alivecast 292・tabilife 299・citadel-ai 299 は判断待ちのまま）。out：表示テキストの差分は `/company/pkshatech/` のみ・sitemap 197→198・計測リンク 0→0
- HEAD の worktree（/tmp/tox1214/wt）でビルド（共通ロック下）。precheck ✅ 全項目OK（249頁・noindex 51）。source `c790a9d` → deploy `3a013d586`（09:27 push → 09:41 反映）。本番 ?cb=：robots 指定なし・3993 の行あり、sitemap 198（pkshatech 1件）、fabercompany は noindex,follow のまま。Indexing 枠切れ（0/55）→ sitemap 再送信
- 点検 trust-audit 12/14 C3「監修者」（/company/f-innovations/）は誤検知：QUERYA（querya.jp・12/14 curl 200 で「統括責任者・監修者」「株式会社ファーストイノベーションが運営する」を確認）を出典つきで紹介した文で、当サイトの監修表示ではない。変更なし
- 次の候補（company-facts 未登録・300字まで残り少ない順）: fabercompany 235・karakuri 231・primenumber 227（いずれも非上場＝設立・代表者だけでは300字に届かない見込み）・nttdata 221・ey 217

### 2026-12-15（朝）EYストラテジー・アンド・コンサルティング を company-facts に登録 → noindex から外す（127頁中 index 77頁）／NTTデータは登録のみ
- **company-facts に登録（42・43社目）**（12/15 curl・UA 指定なし・200）: NTTデータ `https://www.nttdata.com/jp/ja/about-us/profile/`＝設立 2022年11月1日・資本金 1,000百万円（2023年11月1日現在）・代表取締役社長 鈴木 正範・〒135-6033 東京都江東区豊洲3-3-3 豊洲センタービル（従業員数・上場の記載なし）。mentions（flatten＋同じ判定）＝GEO true（フッターの「GeoLite」に一致＝誤一致）・生成AI true（ナビ）。EY `https://www.ey.com/ja_jp/about-us/ey-strategy-and-consulting`＝発足 2020年10月・代表取締役社長 近藤 聡／代表取締役 川口 宏・吉川 聡・伊賀山 真吾・資本金 4億5千万円・人員数 4,429名（2026年5月1日現在）・〒100-0006 東京都千代田区有楽町一丁目1番2号 東京ミッドタウン日比谷 日比谷三井タワー。mentions＝GEO true（「Geostrategic Business Group」に一致＝誤一致）。国税庁の照合は未実施。fetch-company-facts.py は偽 UA のため実行せず手で登録（mentions はその flatten を import して計算）
- 固有本文（`/tmp/d1215-tox/measure.py`＝12/10 と同じ物差し）: ey 217→311・nttdata 221→251（表示に出るのは 設立・代表者のみ）。ey だけ company-noindex.json から外した（51→50）。nttdata は noindex のまま（水増しはしない。1回目のビルドで両方外して測り、nttdata を戻して再ビルド＝source eeed7aa の件名「51→49」は fa85cbe で訂正）
- HEAD の worktree（/tmp/d1215-tox/wt）でビルド（共通ロック下）。precheck ✅ 全項目OK（noindex 50）。表示テキストの差分は company/ey・nttdata の2頁のみ・sitemap 202→203（追加は /company/ey/ のみ）・計測リンク 0。source `fa85cbe` → deploy `5f23c7f21`
- 次の候補（company-facts 未登録・300字まで残り少ない順）: fabercompany 235・karakuri 231・primenumber 227（非上場・設立と代表者だけでは届かない見込み）。登録済みで300字未満は nttdata 251 が加わった

### 2026-12-17（朝）Faber Company を company-facts に登録 → noindex から外す（127頁中 index 78頁）
- **company-facts に登録（44社目）**: 公式 `https://www.fabercompany.co.jp/company/outline/`（12/17 curl・UA 指定なし・200）＝上場 東京証券取引所スタンダード市場（証券コード：220A）・設立 2005年10月24日・資本金 1億円・従業員数 80名（2025年9月末）・代表取締役 稲次正樹／代表取締役執行役員Founder 古澤暢央・東京本社 〒105-6923 東京都港区虎ノ門4-1-1 神谷町トラストタワー23F（受付）。mentions（fetch-company-facts.py の flatten＋同じ判定）＝LLMO・GEO・生成AI true（ナビの「GEO/LLMO支援」「ミエルカGEO」「生成AI検索で…」＝同社のサービス名で誤一致ではない）。国税庁の照合は未実施
- 固有本文 fabercompany 235→333字（`/tmp/d1217-tox/measure.py`＝12/10 と同じ物差し・deploy で ey 311・nttdata 251・karakuri 231 を再現してから使用）→ company-noindex.json から外した（50→49）。他社の値は不変（alivecast 292・tabilife 299・citadel-ai 299・nttdata 251）。out：表示テキストの差分は `/company/fabercompany/` のみ・sitemap 211→212（追加は fabercompany のみ）・計測リンク 0
- HEAD の worktree（/tmp/d1217-tox/wt）でビルド（共通ロック下）。precheck ✅ 全項目OK（261頁・noindex 49）。source `e32de55` → deploy `71b8c0248`（09:30 push → CF キュー待ちで 09:56 反映）。本番 ?cb=：robots 指定なし・220A の行あり、sitemap 212（fabercompany 1件）、karakuri は noindex,follow のまま。Indexing 1 200
- 次の候補（company-facts 未登録・300字まで残り少ない順）: karakuri 231・primenumber 227（非上場）・c3reve 214・go-spiral 210・principle-c 210

### 2026-12-18（朝）次の noindex 社の選定 → 300字に届く社なし／Speee の company-facts を公式どおりに更新（noindex のまま）
- 表示に出る facts は 設立・従業員数・上場・代表者＋出典URL のみ。12/18 公式で材料を取り、deploy の HTML に行を差し込んで同じ物差し（/tmp/d1217-tox/measure.py）で試算: abejainc 191→271（/company/about：設立 2012年9月10日・140名（2026年8月末時点）・代表取締役CEO 岡田 陽介＋上場）、karakuri 231→259（about.karakuri.ai/company/：設立 2016年10月3日・代表取締役 小田 志門）、c3reve 214→242。primenumber は /company が 202（本文なし）。**未登録の noindex 社で300字に届く社は無い**（上場社でも +80 前後・基底が 215 以下）。水増しはしないので noindex 解除は0
- 代わりに公式と食い違う値: Speee（登録済み・noindex）の資本金 2,906,030千円（2025/9/30）→ 公式 speee.jp/company/（12/18 curl・200）2,996,111千円（2026年9月30日）。あわせて 従業員数 679名（2026年9月30日）・上場に証券コード 4499・代表取締役 CEO 大塚 英樹・所在地を登録。固有本文 215→267 で noindex のまま（49）。out の表示テキスト差分は company/speee のみ。source `169178d` → deploy `85e31cf55`
- 次の候補なし（facts 登録だけでは届かない）。300字に届かせるには会社ページに事実の節を足す設計判断が要る

### 2026-12-19（朝）既定案 nttdata noindex のまま／CINC（company-facts の checkedAt 最古 8/7 群）を公式で照合
- 既定案（12/18 宣言・回答なし）: nttdata は noindex のまま（company-noindex.json 変更なし・ビルド後も noindex, follow）
- CINC 公式 `https://www.cinc-j.co.jp/about/`（12/19 curl・UA 指定なし・200）＝資本金 944百万円（資本準備金等含む）・従業員数 114名（連結、2025年10月31日時点）・本社 東京都港区虎ノ門1丁目21-19 東急虎ノ門ビル6階・代表取締役社長 石松 友典＝登録値とすべて一致。未登録だった 設立日 2014年4月、`/ir/stock/` の 証券コード 4378・東京証券取引所グロース を追加し checkedAt 12-19
- HEAD の worktree（/tmp/d1219-tox/wt）でビルド（共通ロック下）。precheck ✅ 全項目OK（263頁・noindex 49）。表示テキストの差分は company/cinc-j のみ・計測リンク 0。source `c62926e` → deploy `5fa4d8301`
- 次の照合候補（checkedAt 8/7 のまま）: ナイル・PLAN-B（hq が「大阪本社: 〒550-0013」で住所が欠けている）・ニュートラルワークス（従業員 2024年4月現在）・Queue・メディアエクシード・バクリ（infoPageUrl なし）

### 2026-12-20（朝）PLAN-B（company-facts の checkedAt 最古 8/7 群）を公式で照合
- 公式 `https://www.plan-b.co.jp/company/`（12/20 curl・UA 指定なし・200）＝設立 平成15年10月22日（沿革 2003/10 有限会社 PLAN-B を設立・2007/05 株式会社に組織変更）・代表取締役 鳥居本 真徳・従業員数 265名 ※2025年12月現在（グループ会社含む）・資本金 100,000,000円＝登録値と一致。欠けていた所在地を補完（大阪本社 〒550-0013 大阪市西区新町1-28-3 四ツ橋グランスクエア 6階／東京本社 〒141-0022 東京都品川区東五反田2-5-9 CIRCLES with 島津山 3階）、設立を「2003年10月22日（有限会社 PLAN-B として設立）」（foundingDate が出る形）、代表者に役職。checkedAt 12-20。mentions は再判定していない
- HEAD の worktree（/tmp/d1220-tox/wt）でビルド（共通ロック下）。precheck ✅ 全項目OK（263頁・noindex 49）。表示テキストの差分は company/plan-b のみ（noindex のまま）・計測リンク 0。source `3c496f5` → deploy `8c42e6c5a`
- 次の照合候補（checkedAt 8/7 のまま）: ナイル・ニュートラルワークス（従業員 2024年4月現在）・Queue・メディアエクシード・バクリ（infoPageUrl なし）

### 2026-12-21（朝）ニュートラルワークス（company-facts の checkedAt 最古 8/7 群）を公式で照合
- 公式 `https://n-works.link/company`（12/21 curl・UA 指定なし・200）＝代表取締役 三木 五月・設立 2016年12月・資本金 10,000,000円・従業員数 32名（2024年4月現在＝公式の表記のまま更新なし）＝登録値と一致。欠けていた所在地を補完（〒251-0041 神奈川県藤沢市辻堂神台2丁目2番地1 アイクロス湘南8階A号室）、設立の表記ゆれ「2016 年 12 月」→「2016年12月」、checkedAt 12-21。mentions は再判定していない
- HEAD の worktree（/tmp/d1221-tox/wt）でビルド（共通ロック下）。precheck ✅ 全項目OK（noindex 49）。表示テキストの差分は company/n-works のみ（noindex のまま）・sitemap 差分なし・計測リンク 0。source `e822d08` → deploy `0b11a2e6f`
- 次の照合候補（checkedAt 8/7 のまま）: ナイル・Queue・メディアエクシード・バクリ（infoPageUrl なし）

### 2026-12-22（朝）ナイル（company-facts の checkedAt 最古 8/7 群）を公式で照合
- 公式 `https://nyle.co.jp/company/about/`（12/22 curl・UA 指定なし・200）＝設立 2007年1月15日・代表取締役社長 高橋飛翔・東証グロース（5618）は一致。従業員数 268名→「274名（連結・2026年8月末日現在）」に更新、本社所在地を補完（〒141-0022 東京都品川区東五反田1-24-2 JRE東五反田一丁目ビル7F）、hq_raw_rejected 削除、checkedAt 12-22。資本金は会社概要ページに記載なし＝足していない。mentions は再判定していない
- HEAD の worktree（/tmp/d1222-tox/wt）でビルド（共通ロック下）。precheck ✅ 全項目OK（noindex 49）。表示テキストの差分は company/nyle のみ（noindex のまま）・sitemap 差分なし・計測リンク 0。source `8be2c5f` → deploy `a99d93826`
- 次の照合候補（checkedAt 8/7 のまま）: Queue・メディアエクシード・バクリ（infoPageUrl なし）

### 2026-12-23（朝）Queue・メディアエクシード・バクリ（company-facts の checkedAt 8/7 群・最後の3社）を公式で照合
- すべて 12/23 curl・UA 指定なし・200。Queue `https://queue-tech.jp/company`＝資本金・従業員数・所在地・代表者は一致、設立 2024年4月 を追加。メディアエクシード `https://mediaexceed.co.jp/company/`＝設立・資本金・人数は一致、従業員の時点「3拠点合計・2025年1月現在」・本社所在地・役職を補完。バクリ `https://www.bakuri.co.jp/company/about/`＝infoPageUrl・代表取締役 荒川 大史・所在地を登録（設立・資本金・従業員数は公式に記載なし＝足していない）。mentions は再判定していない
- HEAD の worktree でビルド（共通ロック下）。precheck ✅ 全項目OK（263頁・noindex 49）。表示の差分は company の3頁のみ（mediaexceed は noindex のまま）・sitemap 差分なし・計測リンク 0。source `d4e1238`・`8363971` → deploy `35bcb9f15`（09:29 反映）
- checkedAt 8/7 の残りは 0社

### 2026-12-24（朝）ギブリー・アイティーケアーズ・ECマーケティング・ファーストイノベーション（company-facts の checkedAt 11/7〜11/10 群）を公式で照合
- 🚨アイティーケアーズ: 旧公式 `it-cares.biz` は全URL 404「当サイトは新ドメインへ移行いたしました」（移転先の記載なし）。検索で見つけた `https://it-cares.jp/company/` の社名・住所・代表・設立が登録値と一致＝同じ会社と確認し、officialUrl・根拠URL・料金・実績を差し替え（service-facts・category-keep・candidates・company-facts）。slug は `it-cares` のまま。料金＝LLMO・AI検索最適化 20,000円／90,000円〜／月29,000円（税別・`/pricing/`）、HP制作 80,000円〜（税別）、実績 300→600件以上（`/company/`）。AEO は `/services/llmo/` に「AEO対策」の明記あり＝aeo 維持
- 新サイトには AI業務改善コンサル・AIエージェント導入・AI業務自動化・LLMO のサービスページがある＝領域追加の候補（件数が変わるので未実施。category-reject の dx-consul の理由は旧サイト時点のもの）
- ギブリー: 従業員等 581名の「2025年6月現在」が公式から無くなったので外した。ECマーケティング・ファーストイノベーションは一致。mentions は再判定していない
- HEAD の worktree でビルド（共通ロック下）。precheck ✅ 全項目OK（266頁・noindex 49）・計測リンク 0。source `475e565` → deploy `fd1b17d94`
- 次の照合候補: ウィブレイン 11/11・BOZUP 11/12・ロックスライフ 11/13

### 2026-12-25（朝）ウィブレイン・BOZUP・ロックスライフ（company-facts の checkedAt 11/11〜11/13）を公式で照合
- すべて 12/25 curl・UA 指定なし・200。設立・代表・所在地（ロックスライフは資本金も）は3社とも登録値と一致。ウィブレイン（`/service/seo/` の4プラン・半年契約・北摂10%割引）、ロックスライフ（`/aeo-geo/` 55,000円／110,000円／月165,000円）の料金も一致
- 🚨BOZUP: `/web-service/` の月額が 20,000円〜 → **30,000円〜（税別）** に変わっていたので更新（制作費 120,000円〜は不変）。AEO の記載はトップ（「AI検索・AI引用対策（AEO）」）に移ったので aeo の根拠URLを `https://bozup.co.jp/` に
- BOZUP の LLMO: 公式サイト全10ページに LLMO・GEO・AIO の語が無くなった＝llmo の根拠が消えている。外すと LLMO の社数が変わるため判断待ち。それまで service-facts の checkedAt は 11/12 のまま、料金だけ「12-25 確認」と注記
- company-summary の rocks-life（checkedAt 11/20）は法人番号の行を再確認していないので日付不変。mentions は再判定していない

### 2026-12-26（朝）LUCRIS・Makutane（company-facts の checkedAt 最古 11/15〜11/16）を公式で照合／ロックスライフの法人番号を国税庁で再確認／GSC 表示半減の切り分け
- すべて 12/26 curl・UA 指定なし・200。設立・所在地（Makutane は代表・資本金も）は登録値と一致
- 🚨LUCRIS `/aeo/`: 集客プラン 月額 20万円 → **15万円（税別）**。観測 5万円・運用 10万円・初期 50万円・最低6ヶ月は不変。5領域の根拠ページも確認
- 🚨Makutane `/service/`: 旧「個別見積もり・月1万円〜・テレアポ 3万円」が無くなり、初期診断 15万円／初期実装 30万〜45万円／継続 月額20万円〜／広告運用 広告費の20％（最低月額5万円）（税別）に更新
- Makutane の Web制作: 事業内容は「AI検索対策・SEO／広告運用」だけになり、HP・LP の改修は AEO・SEO・広告運用に必要な範囲で対応、との記載＝web-seisaku の根拠が弱い。外すと社数が変わるため判断待ち。それまで service-facts の checkedAt は 11/16 のまま、料金だけ「12-26 確認」と注記
- ロックスライフ: 国税庁 3010701030977＝商号・所在地・旧商号（2016/9/23 変更）が一致、公式の法人概要・AI検索通信簿・CMO代行の料金も一致 → company-summary の checkedAt 12-26
- GSC 表示 11,247→5,411（12/10〜16 → 12/17〜23）: 減少の77%は /company/anotete/（8,908→4,394）、18%は /company/bakuri/（1,340→264）。クリックは 22→21。技術面（全223URL 200・canonical 自己参照・noindex 0・robots 許可・URL検査 登録済み）に異常なし。「あのてて」は平日 8〜14時・PC 中心の検索で、公式の ANOTETE GAMES（ミニゲーム）を探す語とみられる（推測）
- HEAD の worktree でビルド（共通ロック下）。precheck ✅ 全項目OK（272頁・noindex 49）・計測リンク 0。source `835a0e2` → deploy `a9ba6e064`
- 次の照合候補: BLJ 11/17・cantik 11/18・Tabi Life／トライエッジ 11/19

### 2026-12-27（朝）BLJ・cantik（company-facts の checkedAt 最古 11/17〜11/18）を公式で照合
- すべて 12/27 curl・UA 指定なし・200。BLJ は設立・代表・所在地・3領域の根拠・「500社以上」（`/aio/`）・料金の記載なし、すべて登録値と一致（確認日のみ更新）
- 🚨cantik `/aio/`: 旧「お試しAIO 月9,800円／王道AIO 月19,800円・初期費用0円」が無くなり、**1区分 月100,000円／2区分 150,000円／3区分 200,000円／4区分 250,000円・初期費用 100,000円・最低利用期間12ヶ月（税別）** に。同じページの「月19,800円〜・初期費用0円」は KURUKURU（サブスクHP）と SEO・MEO・UNYO の料金＝AI検索対策ではない。支払い比較欄の注記にだけ「初期費用0円」が残っているが、料金表・見出し・単体契約の説明はすべて初期10万円
- cantik の会社概要（所在地・代表・設立・資本金・従業員）、国税庁の2法人、合同会社CANTIK の公式サイトも一致。company-summary の checkedAt は MV の説明欄を開き直していないので 11/26 のまま（料金の行だけ本文に 12/27 確認と記載）
- HEAD の worktree でビルド（共通ロック下）。precheck ✅ 全項目OK（272頁・noindex 49）・計測リンク 0。deploy `5ec67078a`
- 次の照合候補: Tabi Life／トライエッジ 11/19・IDEATECH 11/21

### 2026-12-28（朝）アイティーケアーズの領域追加（既定案）・Tabi Life・トライエッジを公式で照合
- すべて 12/28 curl・UA 指定なし・200。アイティーケアーズは it-cares.jp のサービスページを1領域ずつ読み、5領域を追加（2→7）: llmo `/services/llmo/`・ai-kaihatsu `/services/ai-development/`・ai-agent `/services/ai-agent-setup/`・gyomu-jidoka `/services/ai-automation/`・dx-consul `/services/ai-agent-planning/`（AI導入のコンサルティング。旧サイト時点の category-reject は削除）。rag は開発の「想定例」に社内資料検索があるだけなので見送り
- トライエッジ: 料金は全件一致。「税込・税別の記載なし」→ 公式に「税別」の明記。AI社員（TRIEDGE AGENT・`/service/ai-staff`）は ai-agent の候補だが件数が変わるため判断待ち。Tabi Life: 会社情報・実績は一致、AEO の3プラン名を追記（金額は非公表のまま）
- ⚠️ `fetch-service-facts.py --rescore --dry` は遅く途中で止めた（差分0は未確認。keep/facts と service-facts の一致は3社とも確認）。このスクリプトは未キャッシュのURLをブラウザ風UAで取りに行くので注意
- HEAD の worktree でビルド（共通ロック下）。precheck ✅ 全項目OK（274頁・noindex 49）・計測リンク 0。source `b087ef2` → deploy `2bf7a04eb`
- 次の照合候補: IDEATECH 11/21

### 2026-12-29（朝）BOZUP を LLMO から外す（既定案）・IDEATECH を公式で照合
- すべて 12/29 curl・UA 指定なし・200。BOZUP は公式の静的サイトマップ全10ページを取得し、HTML 全文に LLMO・GEO・AIO・生成エンジン・llms.txt が0件（トップは「AI検索・AI引用対策（AEO）」）＝llmo を外した（3→2領域: aeo・web-seisaku。LLMO 51→50社。件数・title・構造化データはデータから自動計算）。category-reject に理由を追加。制作費 120,000円〜・月額 30,000円〜（税別）、会社概要は一致
- 🚨IDEATECH: 「LLMO（IDEA LLMO）は金額の掲載なし」が古かった。`/pricing/`（最終更新 2026年12月7日）と `/service/idea-llmo/` に金額あり＝コンサルティング 初期 50万円・6ヶ月 月額60万円／12ヶ月 月額45万円、実行支援 月額50万円／40万円／60万円（税別）。AEO（X-Questions）は見積もりのまま。priceSource を `/pricing/` に。IDEA DESIGN・IDEA AI の金額、支援企業数 800社以上、会社概要、4領域の根拠は一致。mentions は再判定していない
- 料金欄に「金額の掲載なし」と書いた他社も、後から公開されている可能性がある（次の照合の観点）

### 2026-12-30（朝）Makutane を Web制作 から外す（既定案）・料金「掲載なし」の3社を公式で再照合
- すべて 12/30 curl・UA 指定なし・200。Makutane は公式 sitemap の全22ページを語句検索し、Web制作のサービスなし（`/service/` は「AI検索対策・SEO」「広告運用」の2つ。HP・LP の改修はその範囲内）＝web-seisaku を外した（3→2領域: aeo・llmo。Web制作 45→44社。件数・title・構造化データは自動計算）。category-reject に理由を追加。料金は 12/26 から変更なし
- カンドウ（AEO の FAQ 44件の見出しと料金FAQ）・アズ・マーケティング（AIMention は `/tokusho` に「すべて税込」、AIComms は `aicomms.jp/pricing` に「全て税抜き」）・ECマーケティング（`/service/promotion/llmo_research/` は「お問合せください」）は、AEO/LLMO の金額が今も掲載なし＝値の変更なし。確認日だけ 12/30
- HEAD の worktree でビルド（共通ロック下）。precheck ✅ 全項目OK（282頁・noindex 49）・計測リンク 0。source `3af7b77` → deploy `9e8bc6abd`
- 次の照合候補: aaip 10/9・secondz 10/13・Cozies 10/30（いずれも金額の掲載なし）

### 2026-12-31（朝）Cozies のWeb制作料金を追加・aaip・secondz を公式で再照合
- すべて 12/31 curl・UA 指定なし・200（robots 確認済み）。🚨Cozies: 「料金 未確認」→ 公式の Framer 制作支援ページ `/service/ax/framer` に **基本プラン 450,000円〜・カスタムプラン 要見積もり**（税の記載なし・Framer の利用料は別途）の掲載あり＝priceDisclosed null→true・priceSource を差し替え（category-keep の facts も同じ値）。LLMO コンサルティングのページは今も金額の掲載なし。`/company` は 404（会社概要は `/about`）
- aaip: 会社概要・4領域の根拠・AIソリューションズの4種・FAQ の費用・事例4件とも一致、金額の掲載なし。secondz: 5領域の根拠・導入事例とも一致、`/agentsense` は「有償診断」で金額の掲載なし。確認日だけ 12/31
- 料金の集計（公開 50→51社・判断できた 68→69社）はデータから自動計算。HEAD の worktree でビルド（他セッションの未追跡記事があるため）
- 次の照合候補: 料金 null（未確認）の会社のうち、別のサービスページに金額がある例が他にもあり得る（Cozies と同じ型）

### 2027-01-01（朝）トライエッジを AIエージェント開発に追加（既定案）・料金「未確認」のアドマノ・イーストクリエイティブ・ユーザーローカルを公式で照合／PHP 8.2 のサポート終了
- すべて 1/1 curl・UA 指定なし・200（robots 確認済み）。トライエッジ: `/service/ai-staff`（TRIEDGE AGENT＝Slack・Discord で使うAIエージェント。導入・連携・運用まで担当）を根拠に ai-agent を追加（3→4領域・AIエージェント開発 42→43社。件数・title・構造化データは自動計算）。料金は月額1体 30,000円（専門 50,000円）・初期 50,000円〜・最低6ヶ月（税別）。AEO・研修の料金は `/service/price` と一致
- 🚨アドマノ: 「料金 未確認」→ 公開。`/service/seo-aio-llmo-strategy/`（初期調査 550,000円＋月 110,000〜550,000円）・`/service/llmo-consulting/`（初期設計 550,000円〜・月額 110,000円〜）、いずれも税込。aeo・llmo の根拠URLもトップからサービスページへ。料金の公開 51→52社・判断できた 69→70社
- イーストクリエイティブ（`/faq/`＝個別見積もり）・ユーザーローカル（チャットボットは初期費用＋月額・金額は資料）は金額の掲載なし＝null のまま説明だけ追加
- 判断待ち: ピボーテの aeo（トップ・`/reason` に AEO の語が0件）、ユーザーローカルの llmo（根拠がトップのメディア掲載一覧だけ）＝外すと社数が変わるため未実施。ユーザーローカルの checkedAt は 10/2 のまま
- PHP2Shell の記事: PHP 8.2系のセキュリティサポートは 12/31 で終了（php.net の eol.php・supported-versions.php で確認）→「終了します」「年内に」の3か所と FAQ を訂正
- 次の照合候補: ピボーテ・bon・イノーバ・TechSuite・キカガク（料金 null）

### 2027-01-01（昼）会社ページ7社を公式で照合（bakuri・jetb・nocoderi・0120・westana を訂正、jinrai・kazaneya は変更なし）
- 🚨nocoderi: 国税庁で 2026-11-24 に商号が「株式会社ＡＩ開発ラボ」へ変更。会社ページの title・h1・本文だけ直した。一覧カードなどに出る社名（candidates.json・service-facts.json）は約110頁に影響するため未変更＝判断待ち
- jetb: 本店が 4階→3階（国税庁 2026-12-14 変更）。消費者庁の一覧は 11/18 の確認のまま（1/1 は全件を見ていない）
- bakuri: サービスページが全面改訂（llms.txt の設置・競合比較表が無くなり、事例3件・無料AIO診断が加わった）。0120: 業務改善AIのアプリ 月3,000円〜。westana: AEO の「一律の金額はお出ししていません」の文が無くなった

### 2027-01-02（朝）料金「未確認」の TechSuite・イノーバを「公開」に・bon は掲載なしの説明を追加（公式 1/2）
- すべて 1/2 curl・UA 指定なし・200（robots 確認済み）。🚨TechSuite: サイトが全面改訂され、サービス別サイト `ai-search.techsuite.co.jp/price/` に金額あり＝初期包括調査 40万円〜・月額コンサルティング 月40万円〜（税の記載なし）。導入事例も `/case/` にあり（実績 未確認→公開）。根拠URLは `/business/`・`/services/ai-search/` へ
- 🚨イノーバ: LP制作（LP AI瞬作）1ページ 150,000円〜（税抜）、FAQ に Webサイト改善 300万円〜ほかの目安。LLMO/AIO対策は金額の掲載なし。根拠URLをトップからサービスページへ（aeo・llmo・web-seisaku・naisei-shien）
- bon: LLMO/AEO対策・Web制作とも金額の掲載なし＝null のまま。Web戦略の相談（セカンドオピニオン）だけ 16,500／55,000／110,000円（税込）。掲載している領域の料金ではないので「公開」にはしていない
- 料金の公開 52→54社・判断できた 70→72社（自動計算）
- 判断待ち: TechSuite の ai-kaihatsu（根拠は新卒採用ページの社員紹介「AIを使った業務効率化ツールの開発も」だけで、受託開発のサービスページが無い）。反対に AEO・Web制作・生成AI研修・内製化支援は公式にサービスがある（`ai-search.techsuite.co.jp/`・`/website-development/`・`/training/`）が領域に未登録＝社数が変わるため未実施
- 次の照合候補: ピボーテ・キカガク（料金 null）、NTTデータほか checkedAt が 10月のままの会社

### 2027-01-02（昼）会社ページ4社を公式で照合（queue-tech・ai-market・divx を訂正、cinc-j に冒頭の要約を新設）
- すべて 1/2 curl・UA 指定なし・200（robots 確認済み）。🚨Queue: 「個別見積もり・金額の掲載なし」→ AI検索コンサルティング 月額40万円〜・umoren.ai 月額10万円〜・無料ツールの有料プラン 月額29,800円（税込）（`queue-tech.jp/service`）
- CINC: 冒頭の要約を新設。料金「記載を確認できず」→ 公開＝AIsearchmap 月額10,000円〜・BPO 月額198,000円（税別）（`aisearchmap.jp`）。AI検索最適化コンサルティング自体は個別見積もり
- ai-market: サービスの説明を現行の文に（選定は約100社の中から）。divx: プロダクト一覧に AI-OCR・AIコードレビュー・診断・フォレンジック等を追加
- 料金の公開 54→56社・判断できた 72→73社（自動計算）
- lion-ai・ai-native は robots.txt が ClaudeBot を拒否＝照合していない（値は 11/18 の確認のまま）。liginc・c3reve は noindex のため要約を足しても検索に出ない＝判断待ち
