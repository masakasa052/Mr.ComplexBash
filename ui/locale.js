'use strict'
// Translate presentation only. Keep solver statuses, identifiers and source untouched.
const englishTools={
 select:'Select and move',point:'Free point',pointExpr:'Point from expression',objectList:'Objects',on:'Point on line or circle',origin:'Origin',triangle:'Place a triangle',line:'Line',
 segment:'Segment',polygon:'Polygon',ray:'Ray',meet:'Intersect lines',second:'Second intersection',intersections:'Both intersections',
 intersection:'One intersection',unique_intersection:'Unique intersection',chord_midpoint:'Common chord midpoint',
 midpoint:'Midpoint',divide:'Internal division',external_divide:'External division',center:'Center of circle',arc_midpoint:'Arc midpoint',
 perp:'Perpendicular line',foot:'Foot of perpendicular',parallel:'Parallel line',perp_bisector:'Perpendicular bisector',
 circumcenter:'Circumcenter',inc:'Incenter',orthocenter:'Orthocenter',centroid:'Centroid',excenter:'Excenter',
 circle:'Circle through 3 points',diameter:'Circle by diameter',compass:'Compass',centered:'Circle by center and point',
 tangent:'Tangent at a point on a circle',radical_axis:'Radical axis',contacts:'Both contact points',contact:'Point of tangency',unique_contact:'Unique contact',
 tangent_from:'Tangent from an external point',common_tangent:'Common tangent',polar:'Polar',pole:'Pole',
 internal_bisector:'Internal angle bisector',external_bisector:'External angle bisector',reflect:'Reflect across a line',
 point_reflect:'Reflect about a point',translate:'Translate',invert:'Invert',rotate:'Rotate',dilate:'Dilate',angle:'Angle parameter',
 measure_angle:'Angle',similarity:'Similarity',distance:'Distance',distance_ratio:'Distance ratio',similarity_ratio:'Scale factor',
 strict_similarity_ratio:'Nonzero scale factor',hide:'Hide',delete:'Delete',unit:'Unit circle',prove:'Goal'
}
const englishGoals={tangent:'Tangency',equal:'Equality',equal_length:'Equal lengths',parallel:'Parallel',perpendicular:'Perpendicular',
 concurrent:'Concurrent',cyclic:'Concyclic',on_line:'On line',on_circle:'On circle',collinear:'Collinear',equilateral:'Equilateral triangle',
 rectangle:'Rectangle',rect:'Rectangle',direct_similar:'Direct similarity',opposite_similar:'Opposite similarity',similar:'Similarity',
 equal_area:'Equal areas',equal_product:'Equal products'}
const sampleTitles=['Introduction - Simson line','Basics - Japanese theorem','Altitudes','Reflection of the orthocenter','IMO 2012 P1','Advanced - IMO 2013 Problem 4','New construction',
 'Tangent lengths','Circle intersections','Incenter and excenter','Incenter and excenters','6.33 · P = O','6.33 · Free P','Median and area',
 'Products of chords','Quadrilateral area','Midpoint and conjugation','Midpoint and real ratio','6.30 · Chord equation','6.29 · Double angle',
 'Before cancellation','Midpoint and collinearity','Signed pedal area','Advanced - Napoleon’s theorem','Intermediate - Perpendicular Simson lines and the nine-point circle','6.30 · Converse','6.45 · Product identity']
const words={
 'i は虚数単位なので、let には別の名前を使ってください':'i denotes the imaginary unit. Use a different name with let.',
 '三点以上が相異なり全点が共線となる配置では円が存在しない':'No circle passes through three or more distinct collinear points',
 '分子は非零定数。分母の条件は元の式で検査':'The numerator is a nonzero constant. Denominator conditions were checked in the original expression',
 '3点を指定':'Specify three points',
 'angle_directed (dangle) の等式の末尾に mod 180 または mod 360 が必要':'End an angle_directed (dangle) equation with mod 180 or mod 360',
 'assume には複素数式の等式を指定する':'Use an equation between complex expressions after assume',
 'この種類の接線は引けない':'This type of tangent cannot be constructed',
 '三直線の方向が平行で、全ての一致を確認できないため有限の共点を示せない':'The three lines have parallel directions. To prove they share a finite point, we still need to show that all three coincide.',
 '仮定による式の変形を再検算できない':'Could not verify the transformation under the assumptions',
 '仮定の下で計算式の分母が零':'The denominator is zero under these assumptions',
 '仮定付きの多項式判定は係数体 Q(i) の範囲に限る':'Polynomial checks under assumptions require coefficients in Q(i)',
 '仮定付きの計算は係数体 Q(i) の範囲に限る':'Calculations under assumptions require coefficients in Q(i)',
 '先に三角形か円に内接する四角形を定義':'Define a triangle or cyclic quadrilateral first',
 '具体値が指定された円周順または相異条件に反する':'Check that the points are distinct and in the required order around the circle',
 '具体配置で非零を確認できない':'Could not verify that the value is nonzero in this configuration',
 '円周順の探索上限。両立する配置の存在を未確認':'The search for a valid cyclic order reached its limit. It is still unclear whether such a configuration exists.',
 '単位円上の自由点のみ対応。従属点には独立な平方根を割り当てられない':'Only free points on the unit circle are supported. Dependent points cannot have independent square roots',
 '回転角は30度の整数倍のみ対応':'Use a rotation angle that is a multiple of 30°',
 '多項式の係数と恒等式を再検算できない':'Could not verify the polynomial coefficients and identity',
 '多項式の係数の桁数が計算上限を超える':'Too many digits in a polynomial coefficient',
 '多項式の変数数または式の大きさが計算上限を超える':'The polynomial exceeds the variable count or expression size limit',
 '多項式の項数が計算上限を超える':'Too many polynomial terms',
 '多項式除算の計算上限に達した':'Polynomial division limit reached',
 '実根の関係式で分母が零になった':'The equation for the real root makes the denominator zero',
 '実根を含む判定式が零かを確認できない':'Cannot determine whether the expression involving real roots is zero',
 '平方根を含む式で分母の非零を確認できない':'Cannot verify that the denominator involving square roots is nonzero',
 '最後に prove または calculate を指定する':'End with prove or calculate',
 '正の実根が存在しない':'No positive real root exists',
 '比較する2つの値を確認':'Check the two values being compared',
 '法は等式の末尾に mod 180 または mod 360 と書く':'Place mod 180 or mod 360 at the end of the equation',
 '相似判定で具体値の非零性を確認できない':'Cannot verify that the value used to test for similarity is nonzero at these coordinates',
 '相異なる頂点が3点以上必要':'At least three distinct vertices are required',
 '相異なる頂点が3点必要':'Three distinct vertices are required',
 '角に掛けられるのは整数だけ。例 2*dangle(ABC)':'Multiply angles only by integers, as in 2*dangle(ABC)',
 '角の式には角の加減算と * による整数倍だけを指定する':'You can add or subtract angles and multiply them by integers using *',
 '角の式の定数には 0 だけを指定できる':'The only constant allowed in an angle expression is 0',
 '角の整数倍が計算上限を超える':'The integer multiplier of the angle exceeds the limit',
 '角の積が計算上限を超える':'The angle product exceeds the computation limit',
 '角の積の展開が計算上限を超える':'Expanding the angle product exceeds the computation limit',
 '角または面積の比較は等号を一つ使う':'Use exactly one equals sign to compare angles or areas',
 '連立等式の計算上限は32件':'Use at most 32 simultaneous equations',
 '連立等式の計算上限を超える':'The simultaneous equations exceed the computation limit',
 '点の式の計算上限を超える':'The point expression exceeds the computation limit',
 '式を入力':'Enter an expression',
 '常に零以下':'always nonpositive',
 '負':'negative',
 '零':'zero',
 '二等分線の方向':'bisector direction',
 '相似でないため相似比を定義できない':'The triangles are not similar, so there is no scale factor',
 '相似の積の等式を確認できず相似比を求められない':'Cannot determine the scale factor until the product identity is verified',
 '等式を指定':'Enter an equation with one equals sign',
 '非接触':'Non-tangency',
 '基準円上で同じ点の平方根を共有':'Each point on the base circle uses the same square root throughout',
 '基準円上で同じ点の平方根を共有する':'Each point on the base circle uses the same square root throughout',
 '指定':'Selected',
 '式には点または中間式を指定':'Use a point or a name defined with let',
 '半径が零':'Zero radius','接するため別の交点なし':'The objects are tangent, so there is no second intersection',
 '作図と仮定は目標の前に指定':'Place constructions and assumptions before the goals',
 '式または目標を指定':'Enter an expression or a goal','変数名を指定':'Enter variable names','名前が不正':'Invalid name',

 '例題に戻す':'Restore example','全消去':'Clear all','単位円を指定':'Set unit circle','文字':'Text','文字サイズ':'Text size',
 '点名の入力':'Point names','毎回入力':'Ask each time','自動で命名':'Automatic',
 '以下の条件は別途確認が必要です。':'Check the following conditions separately.','真偽は未確定です。':'The result is inconclusive.',
 'ファイルを開けない。JSON または作図コードを確認':'Cannot open file. Check the JSON or construction code.',
 '未定義または分割不能':'Unknown name or ambiguous shorthand','型が異なる':'Wrong object type','直線が平行':'Parallel lines','直線が一致':'Coincident lines','交点または接線が存在しない':'No real intersection or tangent',
 '自動保存できない':'Autosave failed','保存設定を読み込めない':'Cannot load preferences','一部の下書きを復元できない':'Some drafts could not be restored',
 '単位円を選択':'Select a unit circle','単位円に使う円をクリック':'Click a circle to use as the unit circle',

 'ファイル':'File','編集':'Edit','表示':'View','ヘルプ':'Help','新規作図':'New','命令リファレンス':'Reference','実行':'Run','初期化':'Reset','補完':'Complete',
 '作図':'Diagram','選択':'Select','点':'Point','三角形':'Triangle','直線':'Line','交点':'Intersect','円':'Circle','接線':'Tangent','変換':'Transform','測定':'Measure',
 '補助線':'Guides','スタイル':'Style','一覧':'Objects','単位円':'Unit circle','複素座標':'Coordinates','選択点':'Selected','全点':'All','拡大':'Expand','戻す':'Back',
 '数値例で作図できない':'Cannot draw the diagram with these values','点名・中間式・整数が必要':'Expected a point, a name defined with let or an integer','指数は正の整数':'Use a positive integer exponent','開き括弧が必要':'Missing opening parenthesis',') が必要':'Missing closing parenthesis','演算子が必要（積には * を使用）':'Expected an operator (use * for multiplication)','未対応の関数':'Unknown function','点の式の分母が零':'Zero denominator in the expression for this point','数値範囲外':'Value out of range','指数が数値範囲外':'Exponent out of range','証明':'Proof','目標を設定':'Set goal','設定':'Settings','パネルの大きさを戻す':'Reset panels','証明する':'Prove','証明目標':'Goal','未指定':'No goal','未実行':'Not run','中断した':'Stopped','中断':'Stop','座標設定　自動':'Automatic coordinates',
 '証明済み':'Proved','条件付きで証明':'Proved with conditions','証明できませんでした':'Not proved','作図できません':'Construction failed',
 '未使用':'Unused','計算':'Calculate','式を表示':'Show','取得不能':'Unavailable','入力エラー':'Input error',
 '接続済み':'Connected','再接続':'Reconnect','自動保存済み':'Saved','編集中':'Editing','コピー済み':'Copied','閉じる':'Close','ドラッグで移動':'Drag to move',
 '確認した式':'Verified','条件の下で確認した式':'Verified with conditions','判定対象（未証明）':'Not established',
 '中間式の定義':'Definitions','中間式の値':'Values','本体の判定式':'Equation checked','式を整理した結果':'Simplified value',
 '条件の根拠と計算過程':'Details','判定の内訳':'Details','計算記録':'Calculation details','検算の記録':'Verification',
 '証明を LaTeX でコピー':'Copy proof as LaTeX','式と条件を LaTeX でコピー':'Copy as LaTeX with conditions','点を動かすと問題の条件を満たさなくなることがある':'Moving a point may violate the conditions of the problem.',
 '計算結果':'Result','条件付きの計算結果':'Result with conditions','calculate の後に式を指定する':'Enter an expression after calculate',
 '途中結果（条件は未確認）':'Partial results · conditions not checked','座標を計算中':'Computing','証明中':'Proving','座標計算済み':'Coordinates ready',
 '仮定（使用）':'Assumption used','仮定（未使用）':'Assumption not used','仮定':'Assumption','含意':'Implication','定義域':'Domain','存在':'Existence','確認済み':'verified','未確認':'unverified',
 '分母':'Denominator','追加条件':'Conditions','係数':'Coefficient','正の平方根':'Positive square roots','実根の定義':'Root definitions','長さ・比':'Lengths and ratios',
 '面積・積・相似':'Area, products, similarity','面積　△ と △':'Triangle areas','面積　四角形どうし':'Quadrilateral areas','距離の積':'Product of lengths',
 '測定値の一致':'Equal measurements','非退化の':'Nondegenerate ','（非退化）':' (nondegenerate)','相似比（面積 0 を除く）':'Scale factor (nonzero area)','面積 0 を除く':'Exclude zero area','面積 0 も含む':'Allow zero area',
 '開く…':'Open…','作図と表示設定を保存':'Save project','コードのみ保存':'Save code','出力':'Export','元に戻す':'Undo','やり直す':'Redo','選択した図形を削除':'Delete selection','入力補完':'Completion',
 '全体表示':'Fit all','表示倍率を戻す':'Reset zoom','非表示をすべて解除':'Show all objects','列幅を戻す':'Reset panels','表示をリセット':'Reset view','縮小':'Zoom out',
 'コード欄の表示切替':'Toggle editor','中央欄の表示切替':'Toggle results','図だけ表示':'Focus diagram','数式サイズ':'Formula size','関連する作図':'More tools',
 '作図プログラム':'Construction code','問題の切り替え':'Examples','証明を実行':'Run proof','この点の複素座標を計算':'Calculate the complex coordinate','測定値を計算':'Calculate this measurement',
 '拡大・定義・コピー':'Inspect and copy','折り畳み / 展開':'Collapse / expand','根の定義ごとコピー':'Copy with roots','定義ごとコピー':'Copy with definitions','式をコピー':'Copy formula',
 '余白をクリックして配置':'Click an empty area to place a vertex','余白・直線・円上をクリック':'Click the canvas, a line or a circle',
 '直線または2点':'line or two points','円または3点':'circle or three points','直線・円':'line or circle','位置をクリック':'Click to place the point',
 '方向が定まらない（点の一致）':'Coincident points cannot define a direction','未定義の名前':'Unknown name','引数の個数が不正':'Wrong number of arguments','未対応の命令':'Unknown command','再定義':'Duplicate name',
 '比が 2 : 3 なら「2 3」と入力':'For a ratio of 2 to 3, enter “2 3”','倍率を整数か分数で入力（例 2、1/2、-1。0 は不可）':'Enter a nonzero integer or fraction, e.g. 2, 1/2 or -1','反時計回りに何度回すか（例 60）':'Enter the counterclockwise angle in degrees, e.g. 60',
 '倍率と角度（空白区切り）':'Scale factor and angle, separated by a space','角度または宣言した角名':'Angle or parameter','実数角の名前（画面で数値例を調整）':'Angle parameter name','2つの測定値名、または比の名前と値':'Enter two measurement names or a ratio name and its value',
 '同じ定義と依存する行を含めて削除する？':'Delete this definition and all lines that depend on it?',
 '色':'Color','太さ':'Width','線種':'Line style','実線':'Solid','破線':'Dashed','点線':'Dotted','再表示':'Show','候補なし':'No matches',
 '同一円上の相異なる三点は非共線':'Three distinct points on a circle are noncollinear',
 '通常角は angle(ABC) = angle(DEF) の形で、mod を付けずに比較する':'Compare ordinary angles as angle(ABC) = angle(DEF), without mod.',
 '有向角と偏角の式には加減算と整数倍だけを指定し、定数は 0 を使う':'Use sums, differences and integer multiples of directed angles or arguments. The only constant allowed is 0.',
 '有向角には mod 180 または mod 360 を指定':'End a directed angle equation with mod 180 or mod 360',
 '変数名を1件指定':'Specify one variable name','複素平面':'Complex plane',
 '単位円（中心 0、半径 1）':'Unit circle (center 0, radius 1)',
 '自動選択':'Automatic','複素平面上の自由点を独立に置く（単位円の指定なし）':'Independent points · no unit circle',
 '作図可能性の検証':'Check constructions','指定した行以外を検証':'Except marked lines','全て検証':'All lines','指定した行のみ検証':'Marked lines only',
 '計算が完了しなかった':'Calculation interrupted','結果を取得できない':'Could not retrieve result'
}
let english=false
Object.assign(words,{
 // Controls, status, menu items and prompts.
 '作図画面':'Diagram canvas','接続を再確認':'Check connection','作図の成立条件':'Construction assumptions',
 '計算する点を選択':'Select a point to calculate its complex coordinate','測定値':'Measurement','コピーする式':'Formula to copy',
 '条件も含めて LaTeX でコピー':'Copy as LaTeX with conditions','LaTeX をコピー':'Copy LaTeX','Ctrl+C でコピー':'Press Ctrl+C to copy',
 '長さ 0 の辺を除く':'Exclude zero-length sides','長さ 0 の辺も含む':'Allow zero-length sides','両方の三角形の面積が 0 でないことも示すか切り替える':'Choose whether to prove that both triangles have nonzero area',
 '辺が交差しない四角形の頂点を、辺に沿って順に選ぶ':'Select the vertices in order around the quadrilateral. Its sides must not cross.',
 '左辺':'Left','右辺':'Right','元':'Original','像':'Image','直前の点を取り消す':'Undo last point','選択を中止':'Cancel selection',
 '中断通知を送信できない':'Could not send the stop request','サーバーに再接続してから実行':'Reconnect to run a proof',
 'ポートごとに自動保存先が異なる。移動には JSON 保存を使う。':'Each port has its own autosaved drawings. To move a drawing between ports, save it as a JSON file.',
 '画像を書き出せない':'Image export failed','作図ファイルの形式が不正':'Invalid project file',
 '直線または円を選択':'Select a line or circle','点と異なる位置をクリック':'Click away from existing points',
 '先に図形を選択':'Select an object first','異なる点を選択':'Choose a different point',
 '対象をクリック。Esc で選択に戻る':'Click an object or press Esc to cancel',
 '角または倍率を確認':'Check the angle or scale','数値を確認して選び直す':'Check the values and try again',
 '自動描画の辺・円は非表示にできる':'Automatically drawn sides and circles can be hidden',
 '削除前に作図エラーを修正':'Fix the construction error before deleting',
 '一点鎖線':'Dash-dot','コードで非表示':'Hidden in code','非表示':'Hide','削除':'Delete',
 '証明中…':'Proving…','座標を計算中…':'Computing coordinates…','計算中':'Computing',
 '評価エラー':'Evaluation error','使用':'Used',
 '連立仮定が矛盾する（等式から 1 = 0 が従う）':'Inconsistent assumptions (the equations imply 1 = 0)',
 '仮定と定義域を同時に満たす配置の存在は未確認':'No configuration satisfying the assumptions and domain conditions has been verified',
 '連立仮定と定義域を同時に満たす配置の存在は未確認':'No configuration satisfying the assumptions and domain conditions has been verified',
 '仮定から得た式の多項式倍の和として検証できない。余りの非零だけでは反例にならない':'No polynomial certificate found. A nonzero remainder alone is not a counterexample.',
 'prove / calculate の後に作図や仮定は置けない':'Place constructions and assumptions before the goals',
 '目標を指定する':'Enter a goal',
 '混雑中':'Server busy','時間切れ':'Timed out','計算失敗':'Calculation failed','反例あり':'Counterexample found',
 '追加条件付きで座標計算済み':'Coordinates ready with conditions','追加条件の下で証明済み':'Proved with conditions',
 '構成不能':'Construction failed','判定不能':'Not proved','追加条件あり':'additional conditions required',
 '作図の成立を仮定':'construction assumed valid','未定義':'undefined','矛盾':'inconsistent','使用状況不明':'usage unknown',
 '仮定（使用状況不明）':'Assumption · usage unknown','問題文で指定した作図の成立を仮定':'Constructions given in the problem are assumed valid',
 '計算を中断した。':'Calculation stopped.','接続が切れたため計算を中断した。':'Connection lost. Calculation stopped.',
 '同じ番号の計算を実行中。':'This calculation is already running.',
 '同時実行数の上限に達した。別の計算の終了後に再実行できる。':'Server busy. Try again when another calculation finishes.',
 '計算用プロセスが正常に終了しなかった。':'The calculation process exited unexpectedly.',
 '途中の座標と条件は未確認。':'Partial coordinates and conditions are unverified.',
 // Editor diagnostics and the Python parser's corresponding errors.
 '根軸には2円、または点と円を指定する':'Select two circles or a point and a circle for the radical axis',
 '点が円の中心と一致し、根軸が定まらない':'The point is at the center of the circle, so the radical axis is undefined',
 '同一円':'Coincident circles','同心円':'Concentric circles','外分比が1':'External division ratio is 1',
 '反転中心と一致':'Point coincides with the center of inversion','接点が円外または円内':'Contact point is off the circle',
 '指定点が共有点でない':'The point is not on both objects','2解あり。一意でない':'Expected one solution but found two.',
 '接触または数値精度の限界。異なる2解が必要':'Two distinct solutions are required. The objects may be tangent, or the calculation may lack precision.',
 '直線が中心を通り有限の極なし':'The line passes through the center and has no finite pole',
 '指定点が円周上にない':'Point is off the circle','円の中心を指定している':'You selected the center of the circle',
 '円内点から実接線を引けない':'No real tangent passes through a point inside the circle',
 '頂点が重複':'Repeated vertex','辺が交差':'Crossing sides','三角形の頂点が重複':'Repeated triangle vertex',
 '三点が共線または数値精度の限界':'The points may be collinear, or the calculation may lack precision',
 '三点が共線、または数値精度の限界':'The points may be collinear, or the calculation may lack precision',
 '比・倍率の書式が不正':'Invalid ratio or scale','比・倍率・分母が零':'Zero ratio, scale or denominator',
 '固定角は30度の整数倍':'Fixed angles must be multiples of 30°','円には3点を指定':'Specify three points for the circle',
 '仮定は1件まで':'Only one assumption allowed','assume 左辺 = 右辺 を指定':'Use assume f = g','let 名前 = 式 を指定':'Use let name = expression',
 '出力点の数または命令が不正':'Invalid command or number of output points','出力名の重複':'Duplicate output name',
 '頂点数または初期図形が不正':'Wrong number of vertices or invalid base figure','円周順が不正':'Invalid cyclic order',
 '指定された反時計回りの円周順が矛盾している':'The specified counterclockwise orders contradict one another.',
 '数値例の円周順が指定と異なる。点を移動して調整':'Drag the points into the specified cyclic order',
 '座標指定が不正':'Invalid unit circle','角名を指定':'Specify an angle name','点名を1件指定':'Specify one point name',
 '距離の比の分母が零':'Zero denominator in distance ratio','strict の対象が不正':'Unsupported strict goal',
 '長さまたは比を2件指定':'Specify two lengths or ratios',
 '同種の測定値または非負の比を指定':'Use measurements of the same type or a nonnegative ratio',
 '三角形は6点、四角形は8点を周の順に指定':'Select the vertices in order around each figure. Choose six points for two triangles or eight for two quadrilaterals.',
 '=、!=、> または real(式) を指定':'Use =, !=, > or real(expression)','右辺には 0 を指定':'Use 0 on the right-hand side',
 '名前または分割が曖昧':'Ambiguous name or shorthand','未定義の角':'Undefined angle',
 '中間式':'expression','実数角':'real angle','長さ':'length','距離の比':'distance ratio',
 '整数度または宣言済みの角':'integer degrees or a declared angle','正整数':'positive integer',
 '非零の有理数':'nonzero rational number','非負の有理数':'nonnegative rational number',
 '円は (ABC) の形で指定する':'Use (ABC) to specify a circle','分母は零にできない':'Denominator must be nonzero',
 '数値の桁数が多すぎる':'Number too long','整数の桁数が多すぎる':'Integer too long','倍率は零にできない':'Scale must be nonzero',
 '距離の比は非負の有理数で指定する':'Enter the distance ratio as a nonnegative rational number',
 '内分・外分の比は正整数で指定する':'Use positive integers for division ratios',
 '同じ頂点名が重複している':'Repeated vertex name','二つの出力には異なる向きを指定する':'Choose different branches for the two outputs',
 'prove の証明目標がない':'Missing goal after prove',
 'strict は rectangle、equilateral または三角形の相似に指定する':'Use strict with rectangle, equilateral or triangle similarity',
 'equal_area は三角形2組の6点または四角形2組の8点を指定する':'equal_area needs six points for two triangles or eight for two quadrilaterals',
 'assume を使うときの証明は prove f = g または prove real(f) に限る':'For proofs with assume, use prove f = g or prove real(f)',
 'prove は最後の一件だけにする':'Place one prove command at the end','最後に prove を一件指定する':'End with one prove command',
 'assume は一件だけ指定できる':'Only one assume command is allowed',
 'assume は assume f = g の形で等式を一つ指定する':'Use one equality of the form assume f = g',
 'let は let u = 式 の形で指定する':'Use let u = expression','作図命令がない':'Missing construction command',
 '基準の点を複数行に分けて定義する場合は、各行に unit を使う':'Use unit on each line to declare points on the same unit circle.',
 'order は3点以上の反時計回りの順を指定する':'After order, list at least three points counterclockwise around the circle',
 'unit の指定が重複。座標設定は一件だけ':'Specify the base circle only once.',
 '基準円上で相異なると確認できる三点を指定する':'Choose three points on the base circle known to be distinct',
 'construction_mode は legacy / problem / strict のいずれかを指定する':'Set construction_mode to legacy, problem or strict',
 'construction_mode は legacy、problem、strict のいずれかを指定する':'Set construction_mode to legacy, problem or strict',
 '証明または座標計算の入力形式が正しくない':'Invalid proof or coordinate request',
 'names には定義済みの点・長さ・比の名前を配列で指定する':'Use an array of defined point, length or ratio names',
 '入力には文字列が必要':'Expected text input',
 '# @problem と # @aux は作図命令の行末に指定する':'Place # @problem or # @aux at the end of a construction line',
 '作図の指定は行末に # @problem または # @aux を一つだけ書く':'Use one marker per construction line, # @problem or # @aux',
 '未対応の回転角。30度の整数倍を指定する':'Use a rotation angle that is a multiple of 30°',
 '閉じ括弧に対応する開き括弧がない':'Missing opening parenthesis','閉じ括弧が足りない':'Missing closing parenthesis',
 '^ の直後に正の整数が必要':'Use a positive integer after ^','指数は正の整数で指定する':'Use a positive integer exponent',
 '累乗を繰り返すときは (A^2)^3 のように括弧で区切る':'Use parentheses for repeated powers, as in (A^2)^3',
 '式が空か、演算子の後に式がない':'Empty expression or missing operand',
 'prove には f = g、real(f)、f != 0、f > 0 のいずれか一つを指定する':'Use prove with f = g, real(f), f != 0 or f > 0',
 // Conditions and solver reasons. Keep all mathematical qualifiers.
 '仮定による分子と分母の変形を再乗算して確認':'Checked the transformed numerator and denominator by multiplying them back out under the assumptions',
 '全域で有限の倍率を確認。元の三点が一致すれば像の三点も一致':'The scale factor is finite throughout the domain. If all three original points coincide, their images also coincide.',
 '全方向が平行。各基点が第一直線に属するか検査':'All direction vectors are parallel. Check whether the base point of each line lies on the first line.',
 '具体値では元の仮定と実際の配置を検査。記号計算で補った順序は適用しない':'For specific coordinates, the check uses the original assumptions and the actual configuration. Any cyclic order added for the symbolic calculation is ignored.',
 '判定式の左辺が恒等的に 0 とは確認できない':'Could not verify that the left-hand side is identically zero',
 '原点から等距離。距離が零なら全点一致':'All points are equidistant from the origin. If the distance is zero, all points coincide.',
 '同心円（同一円を含む）は一点で接しない':'Circles with the same center cannot be tangent at a single point, even if the circles coincide',
 '指定値では判定式の左辺が 0 にならない':'The left-hand side is nonzero for the given values',
 '相異なる点は高々二つ。正半径の円が存在':'There are at most two distinct points, so a circle of positive radius passes through them all.',
 '直線が定まるには両端の点が異なる必要がある':'Two points determine a line only if they are distinct',
 '二直線に一意な有限交点があるには方向が平行でない必要がある':'Two lines have a unique finite intersection only if they are not parallel',
 '三点を通る円が一意に定まるには三点が非共線である必要がある':'A unique circumcircle requires three noncollinear points',
 '正の半径の円では中心と円周上の点が異なる':'A circle of positive radius cannot pass through its center',
 '正の半径の円では直径の両端が異なる':'The endpoints of a diameter are distinct when the radius is positive',
 '二円の第2交点が一意に定まるには中心が異なる必要がある':'For two circles to have a unique second intersection, their centers must be distinct',
 '既知の共有点と異なる第2交点が存在するにはそこで接していない必要がある':'A second intersection is possible only if the objects are not tangent at the known intersection',
 '非共線な三点を宣言':'The three points are noncollinear by definition','円周上の相異なる点を宣言':'The points on the circle are distinct by definition',
 '単位円上の相異なる頂点の差と、その平方根の和・差は非零':'The two vertices on the unit circle are distinct, so their difference is nonzero. The sum and difference of their square roots are also nonzero.',
 '選んだ弧の中点は避けた頂点と異なる':'The arc midpoint differs from the excluded vertex',
 '単位複素数 V, W の差が非零なので |V+W| < 2':'Distinct unit complex numbers V, W satisfy |V+W| < 2',
 '単位複素数の整数乗と非零定数の積':'Product of a nonzero constant and integer powers of unit complex numbers',
 '相異なる点の差':'Difference of distinct points','単位円上の三角形':'Triangle on the unit circle',
 '頂点を含まない弧の中点はその頂点と異なる':'The arc midpoint differs from the excluded vertex',
 '三辺が正で厳密な三角不等式が成立するため正':'Positive because the side lengths are positive and satisfy the strict triangle inequality',
 '非共線な三点は相異なるため正':'Positive because three noncollinear points are distinct',
 '相似の積の等式':'Similarity product identity','相似の積の等式の下で、一方の非共線と他方の一辺の非零は両方の非共線と同値':'Given the similarity identity, both triples are noncollinear if and only if one is noncollinear and the other has a side of nonzero length',
 '相似の積の等式を確認。倍率は像の辺長を元の辺長で割った非負の値':'Similarity identity verified. The scale factor is the length of an image side divided by the length of the corresponding original side. It is nonnegative.',
 '円周上で二弦の端点が交互に並ぶので内部の一点で交わる':'The endpoints of the two chords alternate around the circle, so the chords meet at exactly one point inside it',
 '対角線の中点が一致し、面積が非零なら単純な平行四辺形。単純性を確認':'The diagonals have the same midpoint and the area is nonzero, so the quadrilateral is a parallelogram with no crossing sides.',
 'K(u,v) = Im(共役(u)·v)。符号付き面積の2倍を二乗して比較':'K(u,v) = Im(conj(u)·v). Compare the squares of twice the signed areas.',
 'N(u) = u·共役(u)。距離は非負なので積の二乗を比較':'N(u) = u·conj(u). Since distances are nonnegative, we can compare the squares of their products.',
 '判定式（目標）':'Goal equation','判定式の左辺を 0 に簡約':'Left side reduces to 0','簡約結果':'Reduced value',
 '多項式の係数を再乗算して確認':'Multiplied the factors back out to check the polynomial coefficients',
 '含意は確認済み。仮定と作図を満たす実配置の存在は未確認':'The implication holds. It remains to show that a real configuration satisfies both the assumption and the construction.',
 '仮定と共役の多項式倍の和として検証できない。余りの非零だけでは反例にならない':'Could not express the target as a sum of polynomial multiples of the assumption and its conjugate. A nonzero remainder alone is not a counterexample.',
 '仮定の下で分母の積が零。全分母を同時に非零にできない':'Under the assumption, the product of the denominators is zero. At least one denominator must be zero.',
 '仮定を満たし、目標の分母もすべて非零になる配置を確認できない':'Could not verify that the assumption holds in any configuration where all denominators in the goal are nonzero',
 '実平方根の関係式を伴う仮定付き証明は未対応':'Proofs with assumptions and real square-root relations are unsupported',
 '仮定が成立しない':'Assumption fails','指定配置で仮定が成立しない':'Assumption fails in this configuration',
 '絶対値の二乗と正の定数の和は零にならない':'A squared modulus plus a positive constant cannot vanish',
 '恒等式または存在条件を確認できない。反例の自動探索は未実施':'Could not verify the identity or the existence of a valid configuration. No search for a counterexample was performed.',
 '二等分線の方向 ≠ 0':'Bisector direction ≠ 0','非零定数':'Nonzero constant','零に簡約':'Reduces to zero',
 '非零な数の積':'Product of nonzero numbers','非零な数の商':'Quotient of nonzero numbers',
 '非零な数の正整数乗':'Positive integer power of a nonzero number','非零な数の共役':'Conjugate of a nonzero number',
 '非零な数の絶対値の二乗':'Squared modulus of a nonzero number','非零性を確認できない':'Could not verify that the value is nonzero',
 '非零性を確認':'Verified that the value is nonzero','全配置で非零とは確認できない':'Could not verify that the value is nonzero in every configuration',
 '全配置で正とは確認できない':'Could not verify that the value is positive in every configuration',
 '大小の比較に必要な実数性を確認できない':'Cannot compare the values without first establishing that they are real',
 '共役との差が零なので実数':'Real because it equals its conjugate','厳密な符号判定で正':'An exact sign check shows that the value is positive',
 '非零な複素数の絶対値の二乗は正':'The squared modulus of a nonzero complex number is positive',
 '累乗が計算上限を超える':'Power exceeds calculation limit','分子または分母の桁数が計算上限を超える':'Numerator or denominator exceeds digit limit',
 '多項式の展開が計算上限を超える':'Polynomial expansion exceeds calculation limit','点の式の計算上限を超える':'Point expression exceeds calculation limit',
 '式の深さまたは数値が計算上限を超える':'The expression is nested too deeply or a value exceeds the calculation limit',
 '分母の積が零。すべての分母を同時に非零にできない':'The product of the denominators is zero. At least one denominator must be zero.',
 '実根を含む複数の分母の両立性を確認できない':'Could not verify that all denominators involving real roots can be nonzero at the same time',
 '外分比が 1:1 のとき有限の外分点は存在しない':'No finite point divides a segment externally in the ratio 1:1',
 'strict の条件を満たさない':'The strict condition fails',
 '必要な因子の積が零で同時に非零にできない':'The product is zero, so at least one required factor must be zero.',
 '実根を含む複数の非零条件の両立性を確認できない':'Could not verify that all nonzero conditions involving real roots can hold at the same time',
 '式の定義に必要な因子の積が零。すべてを同時に非零にできない':'At least one factor needed to define the expression must be zero because their product is zero.',
 '指定した実根で係数の内積が正':'The coefficient dot product is positive for the selected real root',
 '絶対値の二乗と正の定数の和':'A squared modulus plus a positive constant',
 '非零性未確認':'Could not verify that the value is nonzero',
 'strict の追加条件':'Additional strict condition','存在の追加条件':'Existence condition',
 '有限点で共点':'Concurrent at a finite point','点の一致':'Coincidence','接触':'Tangency',
 '向きを問わない相似':'Similarity','長さまたは比の一致':'Equal lengths or ratios'
})

// The editor and engine format positional arguments differently. Match complete
// messages and copy their arguments verbatim, including unexpected input tokens.
const uiMessages=[
 [/^仮定の下では (.+) の (.+) が零。非零条件と両立しない$/,(_,ref,v)=>'The assumptions force '+v+' to be zero at '+translate(ref)+', contradicting the nonzero condition'],
 [/^仮定から零になるべき (.+) が非零（(.+)）$/,(_,v,why)=>'The assumptions require '+v+' to vanish, but it is nonzero ('+translate(why)+')'],
 [/^(.+) が成立しないため構成できない$/,(_,v)=>'Construction fails because '+translate(v)+' does not hold'],
 [/^追加仮定 単位円上の (.+) は反時計回りにこの順で相異なると仮定した。追加の相異条件 (.+?)。他の円周順は未検証。(追加の相異条件を満たさない配置も未検証。)?$/,(_,pts,extra,excluded)=>
  'Assume distinct points '+pts+' in this counterclockwise order on the unit circle. Additional distinctness conditions: '+(extra==='なし'?'none':extra)+'. Other cyclic orders were not checked.'+(excluded?' Configurations violating the extra conditions were not checked.':'')],
 [/^(.+) が零のため式を定義できない（(.+)）$/,(_,v,why)=>'Expression undefined because '+translate(v)+' = 0 ('+translate(why)+')'],
 [/^式が不正 (.+)$/,(_,token)=>'Unexpected token in expression: '+token],
 [/^([A-Za-z][A-Za-z0-9_'′]*) と ([A-Za-z][A-Za-z0-9_'′]*) が一致する$/,(_,a,b)=>a+' and '+b+' coincide'],
 [/^strict の条件を満たさない。(.+) が零$/,(_,v)=>'The strict condition fails. '+translate(v)+' is zero.'],
 [/^行 (\d+)、列 (\d+)$/,(_,i,j)=>'Ln '+i+', Col '+j],
 [/^(\d+) 行$/,(_,n)=>'Line '+n],
 [/^(SVG|PNG) 出力$/,(_,kind)=>'Export '+kind],
 [/^別ポート (\d+) で起動。自動保存先が異なるため、終了前に Ctrl\+S で保存$/,(_,n)=>'Port '+n+' has its own autosaved drawings. Press Ctrl+S before closing.'],
 [/^正の平方根 \((\d+)\)$/,(_,n)=>'Positive square roots ('+n+')'],
 [/^(.+)（数値例）$/,(_,n)=>n+' (preview)'],
 [/^(area\(.+\)) の向きが未確認。通常面積の絶対値を外せない$/,(_,area)=>'The orientation of '+area+' is unknown. Its absolute value is required.'],
 [/^(.+) は任意の複素変数$/,(_,n)=>n+' is a complex variable'],
 [/^(.+) は任意の実変数$/,(_,n)=>n+' is a real variable'],
 [/^(.+) は絶対値 1 の複素変数$/,(_,n)=>n+' is a complex variable of modulus 1'],
 [/^(.+) は単位円上の自由点（互いに相異なる）$/,(_,names)=>names+' are distinct free points on the unit circle'],
 [/^(.+) は単位円上の自由点$/,(_,name)=>name+' is a free point on the unit circle'],
 [/^単位円（中心 0、半径 1）、([^。]+)$/,(_,vars)=>'Unit circle (center 0, radius 1), '+vars.replaceAll('、',', ').replaceAll('（',' (').replaceAll('）',')')],
 [/^単位円　(.+)（指定）$/,(_,circle)=>'Unit circle · '+circle+' (selected)'],
 [/^(相似比（面積 0 を除く）|相似比|Nonzero scale factor|Scale factor)　像 ÷ 元　(.+)$/,(_,op,v)=>translate(op)+' · image ÷ original · '+v],
 [/^(.+) は同一直線上にある$/,(_,points)=>points+' are collinear'],
 [/^(●|○)　(接続済み|再接続)$/,(_,dot,state)=>dot+' '+translate(state)],
 [/^(?:(座標|証明) )?([\d.]+) 秒$/,(_,op,n)=>(op?(op==='証明'?'Proof ':'Coordinates '):'')+n+' s'],
 [/^計算時間の上限（([\d.]+) 秒）に達した。$/,(_,n)=>'Calculation timed out after '+n+' s.'],
 [/^この証明エンジンは construction_mode=(\w+) に未対応$/,(_,mode)=>'This engine does not support construction_mode='+mode],
 [/^含意 (\S+)　定義域 (\S+)　(?:配置の)?存在 (\S+)$/,(_,a,b,c)=>'Implication '+translate(a)+' · Domain '+translate(b)+' · Existence '+translate(c)],
 [/^点 (.+) が円 (.+) の中心と一致し、根軸が定まらない$/,(_,p,w)=>p+' is the center of '+w+', so there is no radical axis'],
 [/^対象の種類が違う。(直線|円|点|直線または円|点または円)を選択$/,(_,kind)=>'Select '+({直線:'a line',円:'a circle',点:'a point',直線または円:'a line or circle',点または円:'a point or circle'})[kind]],
 [/^枝の指定が不正。候補 (.+)$/,(_,v)=>'Invalid branch. Choose '+v],
 [/^(未定義の名前|未対応の命令|未定義または分割不能|名前または分割が曖昧|型が異なる|未定義の角|名前が不正|再定義|式には点または中間式を指定)[ 　](.+)$/,(_,msg,id)=>words[msg]+' · '+id],
 [/^未対応の関数 (.+)（積には \* を使用）$/,(_,id)=>'Unknown function '+id+' (use * for multiplication)'],
 [/^(左辺|右辺|元|像)の(頂点が重複|三点が共線または数値精度の限界|辺が交差)$/,(_,side,error)=>words[side]+' · '+words[error]],
 [/^名前「(.*)」は英字で始め、英数字、下線、末尾のプライムを使う$/,(_,id)=>'Invalid name “'+id+'”. Start with a letter. Use letters, digits, underscores and trailing primes.'],
 [/^(\S+) (.+) は定義済み。名前が重複している$/,(_,kind,id)=>translate(kind)+' '+id+' already defined'],
 [/^「(.+)」に未定義の点があるか、点の個数が違う$/,(_,t)=>'Undefined point or incorrect number of points in '+t],
 [/^「(.+)」の点名の分割が曖昧$/,(_,t)=>'Ambiguous point names in '+t],
 [/^「(.+)」は定義済みの名前と直線の略記が曖昧$/,(_,t)=>t+' could refer to a defined object or to a line through two points'],
 [/^「(.+)」は(.+)。ここには(.+)が必要$/,(_,t,kind,expected)=>t+' · '+translate(kind)+' given, expected '+expected.split('または').map(translate).join(' or ')],
 [/^(\S+) (.+) は未定義$/,(_,kind,t)=>'Undefined '+kind.split('/').map(translate).join(' or ')+' · '+t],
 [/^「(.+)」は無効。(.+) を指定する$/,(_,t,v)=>'Invalid '+t+'. Choose '+v.split(' または ').join(' or ')],
 [/^「(.+)」は使えない関数。積は \* で指定する$/,(_,id)=>'Unknown function '+id+'. Use * for multiplication.'],
 [/^「(.+)」は(.+)で指定する$/,(_,t,kind)=>t+' · expected '+translate(kind)],
 [/^(\S+)( の向き)? の(引数|出力名)は (\d+) 個必要$/,(_,op,d,k,n)=>translate(op)+' requires '+n+(d?' branch':k==='引数'?' argument':' output name')+(n==='1'?'':'s')],
 [/^(.+) は基準円上の自由点ではない$/,(_,id)=>id+' is not a free point on the base circle'],
 [/^未対応の(作図|証明目標|命令または書式)「(.+)」$/,(_,kind,t)=>({作図:'Unknown construction',証明目標:'Unknown proof goal',命令または書式:'Unknown command or syntax'})[kind]+' · '+t],
 [/^(\S+) は (\d+) 点を定義する$/,(_,op,n)=>op+' requires '+n+' points'],
 [/^(\S+) は名前を一つ指定する$/,(_,op)=>op+' requires one name'],
 [/^(\S+) の対象がない$/,(_,op)=>op+' requires an object'],
 [/^「(.+)」の位置に点・中間式・整数・括弧内の式が必要$/,(_,t)=>'Expected a point, expression name, integer or parenthesized expression at '+t],
 [/^「(.+)」の前に演算子が必要。積は \* で指定する$/,(_,t)=>'Missing operator before '+t+'. Use * for multiplication.'],
 [/^(\S+) の右辺には 0 を指定する$/,(_,op)=>'Use 0 on the right-hand side of '+op]
]

// Known notation tokens of the solver are operators on mathematical arguments,
// not labels to be replaced arbitrarily inside a sentence or user source.
const notation={直線:'line',中心:'center',距離:'distance',面積:'area',共役:'conj'}
function solverNotation(s){
 return s.replace(/(直線|中心|距離|面積|共役)(?=\()/gu,op=>notation[op])
  .replace(/([a-zA-Z][\w'′]*)からの高さ/g,(_,p)=>'altitude('+p+')')
}
const reportMessages=[
 [/^(.+) の3点をコンマで区切る$/,(_,op)=>'Separate the three points in '+op+' with commas'],
 [/^(.+) の閉じ括弧が足りない$/,(_,op)=>'Missing closing parenthesis in '+op],
 [/^(.+) は名前を一つ以上指定する$/,(_,op)=>op+' requires at least one name'],
 [/^(.+) の指定枝で (.+) が零$/,(_,p,v)=>v+' is zero on the selected branch of '+p],
 [/^(.+) の指定枝で (.+) の長さの二乗が零$/,(_,p,v)=>'The squared length of '+v+' is zero on the selected branch of '+p],
 [/^(.+) の (.+) の非零性は平方根の符号に関する場合分けが必要$/,(_,p,v)=>'Verifying that '+v+' is nonzero for '+p+' requires checking each possible sign of the square roots separately'],
 [/^(.+) の実根を含む分母 (.+) の非零性を確認できない$/,(_,p,v)=>'Cannot verify that denominator '+v+' involving real roots is nonzero for '+p],
 [/^弧中点 (.+) は現行の係数体 Q\(i\) の範囲外$/,(_,p)=>'Arc midpoint '+p+' lies outside Q(i)'],
 [/^(.+) が反転中心と一致し、反転できない$/,(_,p)=>p+' coincides with the inversion center and cannot be inverted'],
 [/^分点の両端 (\S+) と (\S+) が一致している$/,(_,a,b)=>'The endpoints '+a+' and '+b+' coincide'],
 [/^(.+) が一致し相似比が一意に定まらない$/,(_,p)=>p+' coincide. The similarity ratio is not unique'],
 [/^(.+) が共線または重複し、三角形が定まらない$/,(_,p)=>p+' are collinear or repeated. No triangle is defined'],
 [/^(.+) の面積の非零性を確認できない$/,(_,p)=>'Cannot verify that '+p+' has nonzero area'],
 [/^(.+) の単純性を厳密に判定できない$/,(_,p)=>'Cannot determine exactly whether '+p+' is simple'],
 [/^(.+) は頂点が重複し、単純四角形にならない$/,(_,p)=>p+' has repeated vertices and is not a simple quadrilateral'],
 [/^(.+) は円周順から自己交差し、通常の面積を比較できない$/,(_,p)=>'The cyclic order makes '+p+' self-intersecting, so its unsigned area cannot be used for this comparison.'],
 [/^(.+) は符号付き面積が零。退化または自己交差のため単純でない$/,(_,p)=>p+' has zero signed area and is degenerate or self-intersecting'],
 [/^(.+) は自己交差、辺の重なりまたは退化があり、単純でない$/,(_,p)=>p+' is degenerate or has sides that cross or overlap'],
 [/^(.+) が成立しないため接触しない$/,(_,v)=>'No tangency because '+translate(v)+' does not hold'],
 [/^(.+) が成立しない（(.+)）$/,(_,v,r)=>translate(v)+' fails ('+translate(r)+')'],
 [/^(.+) と (.+) の異なる二解を確認できない$/,(_,a,b)=>'Cannot verify two distinct solutions for '+a+' and '+b],
 [/^(.+) を確認できず、一意な接点を選べない$/,(_,v)=>'Cannot select a unique contact point without verifying '+translate(v)],
 [/^(.+) の前提違反。(.+) は正半径の円 (.+) の中心で円周上にない$/,(_,op,p,c)=>op+' requires a point on '+c+'. '+p+' is its center and the radius is positive'],
 [/^外分比の差 (.+)$/,(_,v)=>'External division ratio difference '+v],
 [/^((?:\d+行目|「[^」]+」)(?:、(?:\d+行目|「[^」]+」))*)の作図条件と単位円上の条件から、分子の各因子が非零$/,(_,refs)=>
  'The constructions ('+refs.split('、').map(r=>r.startsWith('「')?r.slice(1,-1):translate(r)).join(', ')+') and the unit-circle conditions make every numerator factor nonzero'],
 [/^(\d+)行目の作図条件から (\S+) と (\S+) は異なる$/,(_,n,a,b)=>'The construction on line '+n+' requires '+a+' and '+b+' to be distinct'],
 [/^直線 ([\d,]+) の方向の K ≠ 0$/,(_,ids)=>'K ≠ 0 for the direction vectors of lines '+ids],
 [/^(\S+) は (\S+) 上だが (\S+) はその上にない$/,(_,a,l,b)=>a+' lies on '+l+' but '+b+' does not'],
 [/^(\S+) と (\S+) の内積が非零$/,(_,v,w)=>'The dot product of '+v+' and '+w+' is nonzero'],
 [/^同一円上の相異なる三点は共線でないことより、(\S+) は直線 (\S+) 上になく、(\S+) はその上にある$/,(_,a,l,b)=>
  'Three distinct points on a circle cannot be collinear, so '+a+' lies off line '+l+' while '+b+' lies on it'],
 [/^中心が一致すれば (.+) とその共役が零となり、(\d+)行目の円 (.+) の非共線条件に反する$/,(_,f,n,c)=>
  'If the centers coincided, '+f+' and its conjugate would vanish, violating the noncollinearity required by circle '+c+' on line '+n],
 [/^面積式の分子 = (.+)$/,(_,v)=>'Numerator of the area expression = '+v],
 [/^内接円の接点 (\S+) は弦 (\S+) の両端の間にあるので (.+) の内部にある$/,(_,p,ab,c)=>
  'The incircle touches chord '+ab+' at an interior point '+p+', which therefore lies inside '+c],
 [/^(\S+) は (\([^)]+\)|\S+) の円周上にあり、(.+)$/,(_,p,c,why)=>p+' lies on circle '+c+' · '+translate(why)],
 [/^内心 (\S+) は三角形の内部にあるので外接円 (.+) の内部にある$/,(_,i,c)=>'the incenter '+i+' lies inside the triangle and hence inside its circumcircle '+c],
 [/^(\S+) は直線 (\S+) 上にある$/,(_,p,l)=>p+' lies on line '+l],
 [/^(\S+), (\S+) は三角形の異なる二辺の内分点なので、この直線は頂点 (\S+) を通らない$/,(_,p,q,a)=>
  p+' and '+q+' lie in the interiors of two different sides of the triangle, so the line through them does not pass through vertex '+a],
 [/^(\([^)]+\)) の外接円を単位円に正規化（中心 0、半径 1）(?:、(.+))?$/,(_,abc,params)=>'Circumcircle '+abc+' normalized to center 0 and radius 1'+(params?' · '+params.split('、').join(', '):'')],
 [/^実平方根（正、共役は自身） (.+)$/,(_,roots)=>'Positive real square roots (self-conjugate) · '+roots],
 [/^問題文の作図（(\d+)行目）を仮定$/,(_,n)=>'The construction on line '+n+' is assumed valid'],
 [/^(.+) は任意の実数角（同じ名前の回転で共有）$/,(_,id)=>id+' is a real angle shared by all rotations that use this name'],
 [/^(.+) は平面上の独立な自由点$/,(_,id)=>id+' is an independent point in the plane'],
 [/^(.+) は非共線な三点$/,(_,points)=>points+' are noncollinear'],
 [/^(.+) は同一円上の相異なる四点$/,(_,points)=>points+' are distinct and concyclic'],
 [/^(.+) は相異なる$/,(_,points)=>points+' are distinct'],
 [/^(.+) は相異なり、円周上で反時計回りにこの順$/,(_,points)=>points+' are distinct in this counterclockwise order on the circle'],
 [/^(.+) は円 (.+) 上の自由点$/,(_,id,c)=>id+' can move freely on circle '+c],
 [/^(.+) は (.+) 上の自由点（直線全体、端点との一致を許す）$/,(_,id,l)=>id+' can move anywhere on line '+l+', including the two points that define it'],
 [/^(.+) は (.+) の外接円上の自由点（この宣言だけでは頂点との一致も許す）$/,(_,id,c)=>id+' can move freely on the circumcircle of '+c+'. This declaration allows it to coincide with a vertex.'],
 [/^(.+)（(strict・退化を除く|退化を許す)）$/,(_,kind,flag)=>translate(kind)+(flag==='退化を許す'?' (degeneracy allowed)':' (strict, nondegenerate)')],
 [/^二つの積の比は ([-\d/]+)$/,(_,v)=>'Ratio of products = '+v],
 [/^実数の積の値は ([^。]+)$/,(_,v)=>'Real product = '+v],
 [/^Im\(L\*conj\(R\)\)(?:（(同じ向き|逆向き)）)? = 0 かつ Re\(L\*conj\(R\)\) > 0$/,(_,mode)=>
  (mode?(mode==='同じ向き'?'Same orientation · ':'Reversed orientation · '):'')+'Im(L*conj(R)) = 0 and Re(L*conj(R)) > 0'],
 [/^(.+) が零$/,(_,v)=>translate(v)+' is zero'],
 [/^半直線の方向 (.+)$/,(_,v)=>'Ray direction '+v],
 [/^偏角の引数 (.+)$/,(_,v)=>'Input to arg '+v],
 [/^分母 (.+)$/,(_,v)=>'Denominator '+v],
 [/^非接触 (.+)$/,(_,v)=>'Non-tangency · '+v],
 [/^四角形 (.+)$/,(_,v)=>'Quadrilateral '+v],
 [/^直線 ([\d,]+) の方向の K = (.+)$/,(_,ids,v)=>'K for the direction vectors of lines '+ids+' = '+v],
 [/^点 ([\d,]+) の K = (.+)$/,(_,ids,v)=>'K of points '+ids+' = '+v],
 [/^存在の追加条件 (.+)$/,(_,v)=>'Existence condition · '+translate(v)],
 [/^(.+) の (.+) に対する方べき（正規化） (.+)$/,(_,id,c,v)=>'Normalized power of '+id+' with respect to '+c+' '+v],
 [/^(.+) と (.+) の交点の判別式（(半径で)?正規化） (.+)$/,(_,a,b,r,v)=>'Intersection discriminant for '+a+' and '+b+(r?' (normalized by radius) ':' (normalized) ')+v],
 [/^(.+) と (.+) の中心の差 ≠ 0$/,(_,p,c)=>p+' − center('+c+') ≠ 0'],
 [/^(.+) と (.+) の中心差 ≠ 0$/,(_,a,b)=>'center('+a+') − center('+b+') ≠ 0'],
 [/^頂点 (.+) の(内|外)角二等分線$/,(_,id,k)=>(k==='内'?'Internal':'External')+' angle bisector at '+id],
 [/^(?:三点 )?(.+) の非共線条件 (.+)$/,(_,ids,v)=>'Non-collinearity of '+ids+' · '+v],
 [/^(.+) の非共線に必要な辺 (.+)$/,(_,ids,v)=>'Side required for non-collinearity of '+ids+' · '+v],
 [/^(.+) の分母 (.+)$/,(_,id,v)=>'Denominator of '+id+' · '+v],
 [/^(.+) の長さの二乗 ≠ 0$/,(_,id)=>'Squared length of '+id+' ≠ 0'],
 [/^相似比の基準辺 (.+)$/,(_,v)=>'Reference side for scale factor · '+v],
 [/^(.+) は非零（(.+)）$/,(_,v,why)=>v+' is nonzero ('+translate(why)+')'],
 [/^(.+) に必要な (.+) が 0$/,(_,id,v)=>v+' = 0 violates the requirement for '+id],
 [/^(.+) が零のため式を定義できない$/,(_,v)=>'Expression undefined because '+translate(v)+' = 0'],
 [/^(.+) の非零性を確認できない$/,(_,v)=>'Cannot verify that '+translate(v)+' is nonzero'],
 [/^(.+) と (.+) が一致し、直線が定まらない$/,(_,a,b)=>a+' and '+b+' coincide, so they do not determine a unique line.'],
 [/^(.+) と (.+) が一致し、半径が零になる$/,(_,a,b)=>a+' and '+b+' coincide, so the radius is zero.'],
 [/^(.+) と (.+) は一致し、交点が一意でない$/,(_,a,b)=>a+' and '+b+' coincide, so their intersection is not unique.'],
 [/^(.+) と (.+) は相異なる平行線で、有限の交点がない$/,(_,a,b)=>a+' and '+b+' are distinct parallel lines, so they have no finite intersection.'],
 [/^(.+) と (.+) は方向が平行で、一意な交点がない（一致するかどうかは未確認）$/,(_,a,b)=>a+' and '+b+' have parallel directions, so they have no unique intersection. They may coincide.'],
 [/^(.+) が共線または重複し、円が定まらない$/,(_,ids)=>ids+' are collinear or repeated. No unique circle.'],
 [/^(.+) と (.+) は (.+) で接し、接点以外の第2交点がない$/,(_,a,b,p)=>a+' and '+b+' are tangent at '+p+', so there is no second intersection.'],
 [/^(.+) の前提違反。(.+) は (.+) 上にない$/,(_,id,p,obj)=>id+' requires '+p+' to lie on '+obj+', but it does not'],
 [/^(.+) に必要な所属 (.+) を恒等式として確認できない$/,(_,id,v)=>id+' requires '+v+' to hold identically. This could not be verified.']
]
Object.assign(words,{
 '分母の成立条件の下で、分子の各因子は単位円上の条件から非零':'Where the denominators are defined, the unit-circle conditions make every numerator factor nonzero',
 '単位円上の条件から、分子の各因子が非零':'Every numerator factor is nonzero by the unit-circle conditions',
 '次の一次式とその共役は係数の行列式が非零で、共通の実根を持たない':'Each linear expression below and its conjugate have a nonzero coefficient determinant and hence no common real root',
 '選んだ弧の中点は、避けた頂点やその頂点と同じ開弧上の点と異なる':'The arc midpoint differs from the excluded vertex and from every other point on the open arc containing that vertex',
 'この点を通る直線は円と相異なる二点で交わる':'A line through this point meets the circle at two distinct points',
 '直線の定義':'Definition of a line',
 '非共線なので二辺の単位方向の和は非零':'The vertices are noncollinear, so the unit vectors along the two sides have a nonzero sum',
 '通常角は二つの回転が同じ向きか、一方を逆にすると一致すれば等しい':'Ordinary angles are equal if the turns agree directly or after reversing one of them.',
 '比較する偏角の差を積の商 L/R の偏角にまとめ、L と R の共役の積を調べる':'Write the difference of arguments as arg(L/R) and examine L times the conjugate of R.',
 '二つの積の比は実数。180度を法として一致':'The ratio of the two products is real, so the angles agree modulo 180°.',
 '両辺の積が一致し、共役との積が正':'The products coincide, so L times the conjugate of R is positive',
 '正の実数ではない':'The ratio is not a positive real number',
 '円周順から二つの回転の正弦の符号を確認':'The cyclic order determines the sign of the sine of each rotation angle',
 '偏角の比較で実数性は確認したが、正の実数とは確認できない':'The ratio is real, but it remains to show that it is positive.',
 '角の定義に必要な積が零。各項を同時に定義できない':'A required product vanishes. The angles cannot all be defined.',
 '共役な因子を組にして絶対値の二乗の積に帰着':'Pairing each factor with its conjugate gives a product of squared moduli',
 '比は絶対値の二乗と非負定数の和で、零は定義条件から除外':'The ratio is a squared modulus plus a nonnegative constant. The domain conditions rule out zero.',
 '絶対値の二乗と非負定数の和に帰着し、零は定義条件から除外':'The result is a squared modulus plus a nonnegative constant. The domain conditions rule out zero.',
 '数値例':'Preview','座標':'Coordinates','方向':'Direction'
})
function translate(s){
 if(!english||typeof s!=='string'||!/[ぁ-龥]/.test(s))return s
 const text=s.trim()
 if(text!==s)return s.replace(text,()=>translate(text))
 if(Object.prototype.hasOwnProperty.call(words,s))return words[s]
 if(s.includes('\n'))return s.split('\n').map(translate).join('\n')
 // Parse the envelope before any pattern that can consume a whole prefix.
 const error=s.match(/^入力エラー　(\d+) ?行目　(.+)$/)
 if(error)return 'Input error · Line '+error[1]+' · '+translate(error[2])
 const line=s.match(/^(\d+) ?行目(?:　(.+))?$/)
 if(line)return 'Line '+line[1]+(line[2]?' · '+translate(line[2]):'')
 for(const [re,format] of uiMessages){
  const args=re.exec(s)
  if(args)return format(...args)
 }
 // Structured report fields use an ideographic space, clauses a full stop.
 // Never split on the punctuation of an unrecognized diagnostic.
 if(s.includes('　')){
  const fields=s.split('　').map(translate)
  if(fields.every(field=>!/[ぁ-龥]/.test(field))||fields[0]==='Input error')return fields.join(' · ')
  return s
 }
 const expr=solverNotation(s)
 if(!/[ぁ-龥]/.test(expr))return expr
 const reason=expr.match(/^([^（）]*?)（(.+)）$/)
 if(reason&&(!reason[1]||reason[1].endsWith('≠ 0')||reason[1].endsWith('定義できない'))){
  return (reason[1]?translate(reason[1])+' ':'')+'('+translate(reason[2])+')'
 }
 // Keep full stops and commas inside nested proof reasons intact.
 const proof=expr.match(/^([^。]+)。(.+ は非零（.+）)$/)
 if(proof && Object.hasOwn(words,proof[1])){
  return translate(proof[1])+' · '+proof[2].split(/(?<=）)、/).map(translate).join(', ')
 }
 const factor=expr.match(/^([^。（]+) は非零（(.+)）$/)
 if(factor)return factor[1]+' is nonzero ('+translate(factor[2])+')'
 if(expr.includes('。')){
  const parts=expr.split('。').filter(Boolean).map(translate)
  if(parts.every(part=>!/[ぁ-龥]/.test(part)))return parts.join(' · ')
 }
 for(const [re,format] of reportMessages){
  const args=re.exec(expr)
  if(args)return format(...args)
 }
 if(expr.includes('、')){
  const parts=expr.split('、').map(translate)
  if(parts.every(part=>!/[ぁ-龥]/.test(part)))return parts.join(', ')
 }
 return s
}
// Translate only pristine bundled text. Never edit comments in a user's project.
sampleTitles[73]='Introduction - Pascal’s theorem'
sampleTitles[71]='Basics - Variables and complex conjugates'
sampleTitles[72]='Intermediate - Miquel point'
const exampleComments={
 1:['For another proof, remove # from both prove commands below and check each one.',
    '1. Show that diagonals PR and QS have the same midpoint.',
    'prove (P+R)/2 = (Q+S)/2',
    '2. Show that the dot product of vectors PQ and QR is zero.',
    'The dot product of the vectors represented by u and v is re(conj(u)*v).',
    'prove re(conj(Q-P)*(R-Q)) = 0'],
 71:['A and D are fixed on the real axis','i','Drag B around the circle. C is the reflection of B across the real axis.','Change var_unit to var to move B anywhere in the complex plane','P moves freely along the real axis','Select a proof goal at the top right'],
 72:['Miquel’s theorem','Spiral similarity',
  'arg(u) is the argument of u, the rotation angle from MA to MD',
  'mod 360 allows angles to differ by whole turns',
  'abs2(u) is the square of the absolute value of u.',
  'Coordinates of the Miquel point','calculate gives the complex coordinate of M',
  'The next line checks the identity after clearing the denominator','Simson line'],
 0:['Simson line','Drop perpendiculars from P to the lines containing the three sides'],
 4:['IMO 2012 P1 · Excenter and contact points'],
 5:['IMO 2013 P4 · diameter endpoints','W can lie anywhere on line BC'],
 22:['Move P inside and outside the circumcircle','Why is the area zero on the circle?','s and t are twice the signed areas'],
 23:['Build equilateral triangles in the same orientation','Try replacing all three angles with 60','Equal sides (coincidence allowed)'],
 24:['Move P on the circumcircle','Where do the Simson lines meet?','Check that the intersection lies on the nine-point circle','Try prove perpendicular l m']
}
function localizedExample(i,source){
 if(!exampleComments[i])return source
 const original=examples[i][2]
 let j=0
 const translated=original.replace(/^#.*$/gm,()=>'# '+exampleComments[i][j++])
 return source===original||source===translated?(english?translated:original):source
}
function setupDesk(){
 const body=document.body
 const pref='complexgeo.desk.'
 function get(k){try{return localStorage.getItem(pref+k)}catch{}}
 function set(k,v){try{localStorage.setItem(pref+k,v)}catch{}}
 english=get('lang')==='en'
 document.documentElement.lang=english?'en':'ja'
 $('lang').textContent=english?'日本語':'English'
 $('lang').onclick=()=>{saveLocal();set('lang',english?'ja':'en');location.reload()}
 const sizes=$('size'),savedSize=get('size')
 if([...sizes.options].some(o=>o.value===savedSize))sizes.value=savedSize
 function applySize(){
  const size=sizes.value
  body.style.setProperty('--coord',size)
  editorLineHeight=Math.max(22,parseInt(size)+10)
  body.style.setProperty('--leading',editorLineHeight+'px')
 }
 sizes.onchange=()=>{applySize();set('size',sizes.value)}
 applySize()
 if(!english)return
 for(const [map,translations] of [[toolNames,englishTools],[goalNames,englishGoals]]){
  for(const k of Object.keys(map))words[map[k]]=translations[k]
  Object.assign(map,translations)
 }
 examples.forEach((entry,i)=>{entry[0]=sampleTitles[i]||entry[0]})
 function render(node){
  if(node.nodeType===3){
   const value=translate(node.data)
   if(value!==node.data)node.data=value
   return
  }
  if(node.nodeType!==1||node.matches('[data-localized],#filename,#lang,script,style'))return
  for(const attr of ['title','aria-label','placeholder']){
   const v=node.getAttribute(attr),label=translate(v)
   if(label!==v)node.setAttribute(attr,label)
  }
  if(!node.matches('svg,math,pre,textarea,code,.cg-math'))for(const child of node.childNodes)render(child)
 }
 render(body)
 new MutationObserver(records=>{
  for(const r of records){
   if(r.target.closest('[data-localized],#filename,#lang'))continue
   if(r.type==='attributes')render(r.target)
   else if(!r.target.closest('pre,textarea,math,svg,code,.cg-math'))for(const n of r.addedNodes)render(n)
  }
 }).observe(body,{subtree:true,childList:true,attributes:true,attributeFilter:['title','aria-label','placeholder']})
}
