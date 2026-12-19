'use strict'
const examples=[
 ['入門 - シムソンの定理','simson',`# シムソンの定理
unit A B C P

# 各辺への垂足
X = foot P BC
Y = foot P CA
Z = foot P AB

draw segment P X
draw segment P Y
draw segment P Z

prove collinear X Y Z`],
 ['基礎 - 日本の定理','nippon',`cyclic A B C D
order A B C D
P = inc B C D
Q = inc C D A
R = inc D A B
S = inc A B C

prove rectangle P Q R S

# 別解：下の2つの prove の行頭から # を外し、1行ずつ証明する。
# ① 対角線 PR と QS の中点が一致することを示す。
# prove (P+R)/2 = (Q+S)/2
# ② ベクトル PQ と QR の内積が 0 であることを示す。
# 複素数 u, v が表すベクトルの内積は re(conj(u)*v) である。
# prove re(conj(Q-P)*(R-Q)) = 0`],
 ['三頂点から下ろした垂線','altitudes',`unit A B C
l = perp A BC
m = perp B CA
n = perp C AB
prove concurrent l m n`],
 ['垂心の鏡像','reflection',`unit A B C
w = circle A B C
H = orthocenter A B C
X = reflect H BC
prove on_circle X w`],
 ['IMO 2012 第1問','imo2012-1',`# IMO 2012 P1　傍心と接点
unit A B C
order A B C
J = excenter A B C
M = foot J BC
K = foot J AB
L = foot J AC

F = meet LM BJ
G = meet KM CJ
S = meet AF BC
T = meet AG BC
U = midpoint S T

w = centered J M
draw segment A S
draw segment A T
prove equal M U`],
 ['発展 - IMO2013第四問','imo2013-4',`# IMO 2013 P4　直径の両端
# W は直線 BC 全体で考える
unit A B C
W on BC
M = foot B AC
N = foot C AB
H = meet BM CN
w = circle B W N
v = circle C W M
O1 = center w
O2 = center v
X = point_reflect W O1
Y = point_reflect W O2

prove collinear X Y H`],
 ['新規作図','untitled',''],
 ['接点の長さ','contacts',`unit A B C
w = centered A B
P = dilate B A 2
T U = contacts w P left right
prove equal_length P T P U`],
 ['二円の交点','intersections',`unit A B C
w = centered A B
v = centered B A
X Y = intersections w v left right
M = chord_midpoint w v
N = midpoint X Y
prove equal M N`],
 ['内心と傍心','bisectors',`unit A B C
D = midpoint B C
I = inc A B D
J = excenter A B D
l = internal_bisector B A D
m = external_bisector B A D
prove on_line I l`],
 ['内心と三傍心','excenters',`unit A B C
D = midpoint B C
I = inc A B D
J = excenter A B D
K = excenter B A D
L = excenter D A B
l = internal_bisector B A D
m = external_bisector B A D
draw segment A D
prove on_line K m`],
 ['6.33　P = O','center',`unit A B C
O = circumcenter A B C
P = midpoint O O
D = foot P BC
UA = point_reflect A O
X = point_reflect UA D
E = foot P CA
UB = point_reflect B O
Y = point_reflect UB E
F = foot P AB
UC = point_reflect C O
Z = point_reflect UC F
prove opposite_similar A B C X Y Z`],
 ['6.33　自由点 P','similar',`unit A B C
point P
O = circumcenter A B C
D = foot P BC
UA = point_reflect A O
X = point_reflect UA D
E = foot P CA
UB = point_reflect B O
Y = point_reflect UB E
F = foot P AB
UC = point_reflect C O
Z = point_reflect UC F
r = similarity_ratio A B C X Y Z
prove strict opposite_similar A B C X Y Z`],
 ['面積と中線','median-area',`unit A B C
M = midpoint B C
prove equal_area A B M A M C`],
 ['円の弦と距離の積','chords',`cyclic A B C D
order A B C D
X = meet AC BD
prove equal_product X A X C X B X D`],
 ['四角形の面積','areas',`unit A B C
D = translate C B A
W = dilate B A 3/2
X = translate B A W
Y = translate C A W
Z = translate D A W
prove equal_area A B C D Z Y X W`],
 ['中点と共役','midpoint-conjugate',`unit A B C
M = midpoint B C
let u = M - B
let v = C - B
prove u*conj(v) - conj(u)*v = 0`],
 ['中点と実数比','midpoint-ratio',`unit A B C
M = midpoint B C
let u = M - B
let v = C - B
prove real(u/v)`],
 ['6.30　弦の直線から等式へ','chords20',`unit A B C
P on AB
prove P + A*B*conj(P) = A + B`],
 ['6.29　偏角を倍にした等式のみ','angle20',`unit A B C
let u = (A-C)/(B-C)
prove u/conj(u) = A/B`],
 ['約分前の分母','division20',`point P
point Q
prove (P-Q)/(P-Q) = 1`],
 ['中点と共線','midpoint-collinear',`unit A B C
M = midpoint B C
prove collinear M B C`],
 ['垂足三角形と符号付き面積','pedal-area',`# P を外接円の内外に動かす
# 円上で面積が 0 になるのはなぜ？
unit A B C
point P
O = circumcenter A B C
X = foot P BC
Y = foot P CA
Z = foot P AB
draw segment P X
draw segment P Y
draw segment P Z
draw segment X Y
draw segment Y Z
draw segment Z X

# s,t は符号付き面積の2倍
let s = im(conj(Y-X)*(Z-X))
let t = im(conj(B-A)*(C-A))
let r = abs2(A-O)
prove 4*r*s = (r-abs2(P-O))*t`],
 ['発展 - ナポレオンの定理','napoleon',`# 同じ向きに正三角形を作る
# 3か所とも 60 に替えると？
unit A B C
D = rotate C B -60
E = rotate A C -60
F = rotate B A -60
draw segment A B
draw segment B C
draw segment C A
draw segment B D
draw segment C D
draw segment C E
draw segment A E
draw segment A F
draw segment B F
X = centroid B C D
Y = centroid C A E
Z = centroid A B F
draw segment X Y
draw segment Y Z
draw segment Z X

# 正三角形の条件（全点一致も許す）
let u = Y-X
let v = Z-X
prove u^2-u*v+v^2 = 0`],
 ['応用 - 直交するシムソン線と九点円','simson-pair',`# P を外接円上で動かす
# 2本のシムソン線はどこで交わる？
unit A B C P
O = circumcenter A B C
Q = point_reflect P O
H = orthocenter A B C
N = midpoint O H
M = midpoint B C
w = centered N M
X = foot P BC
Y = foot P CA
U = foot Q BC
V = foot Q CA
l = line X Y
m = line U V
T = meet l m

# 九点円上にあることを検査
# 直交も試せる　prove perpendicular l m
let u = T-N
prove 4*abs2(u) = abs2(A-O)`],
 ['6.30　仮定から弦の直線へ','assume-chord',`unit A B C
point P
assume P + A*B*conj(P) = A + B
prove real((P-A)/(B-A))`],
 ['6.45　積の恒等式','assume-products',`point A
point B
point C
point D
point E
point F
let U = (A-B)*(C-D)*(E-F)
let V = (B-C)*(D-E)*(F-A)
let M = (B-C)*(A-E)*(F-D)
let N = (C-A)*(E-F)*(D-B)
assume U + V = 0
prove M + N = 0`]
]
// Indices 0–26 belong to format 16 drafts. Append only, never renumber.
const pointsExample=71,miquelExample=72,pascalExample=73
const featured=[0,pascalExample,pointsExample,1,24,miquelExample,23,5]
const islExamples=new Map()
examples.push(['ISL 2023 G1','isl-2023-g1',`unit A B E
M = point 0
F = point -E  # @aux
l = perp B AB
m = perp F AE  # @aux
C = meet l m  # @aux
D = point -C
O = circumcenter A C D
N = midpoint B E
prove on_line N AO`])
examples.push(['ISL 2023 G7','isl-2023-g7',`unit A B C
H = orthocenter A B C
X = reflect B CH
Y = reflect C BH
U = reflect C AH
V = reflect A CH
W = reflect A BH
Z = reflect B AH
P = meet UV WZ
Q = meet WZ XY
R = meet XY UV
I = orthocenter P Q R
J = circumcenter P Q R
prove collinear I J H`])
examples.push(['ISL 2021 G4','isl-2021-g4',`cyclic A B C D
l = tangent (ABC) D
E = meet l BA
F = meet l BC
m = parallel E CD
n = parallel F AD
T = meet m n
H = foot T l  # @aux
K = point_reflect D H
prove concurrent AC DT BK`])
examples.push(['ISL 2019 G2','isl-2019-g2',`unit A B C
order A B C
D = foot A BC
E = foot B CA
F = foot C AB
H = inc A B C  # @aux
I = point B+(D-B)*conj((H-B)/(A-B))  # @aux
J = point C+(D-C)*conj((H-C)/(A-C))  # @aux
M = foot I DF
N = foot J DE
w = centered I M
t = centered J N
P = second MN w M
Q = second MN t N
prove equal_length M P N Q`])
examples.push(['ISL 2019 G7','isl-2019-g7',`unit D E F
I = circumcenter D E F
l = tangent (DEF) D
m = tangent (DEF) E
n = tangent (DEF) F
A = meet m n
B = meet l n
C = meet l m
t = parallel A EF  # @aux
X = meet DI t  # @aux
k = perp D EF
R = second k (DEF) D
P = second AR (DEF) R
Q = second (PCE) (PBF) P
prove on_line X PQ`])

examples.push(["ISL 2023 G2", "isl-2023-g2", "unit X Y Z\nA = point X^2  # @aux\nB = point Y^2  # @aux\nC = point Z^2  # @aux\nP = point C+X*(B-C)/Y  # @aux\nS = foot P AB\nD = second BP (ABC) B\nQ = point P-X*Y  # @aux\nl = perp A CQ\nm = perp B DQ\nE = meet l m\nprove on_circle E (ABC)"])
examples.push(["ISL 2023 G3", "isl-2023-g3", "cyclic A B C D\norder A B C D\nM = arc_midpoint C D A\nlet t = (B-D)/(A-D)*(C-A)/(M-A)\nU = point D+t*(A-D)  # @aux\nV = point C+(B-C)/t  # @aux\nP = meet DU CV\nprove concurrent AD BC PM"])
examples.push(["ISL 2023 G4", "isl-2023-g4", "unit A B C\norder A B C\nM = midpoint_arc B C A  # @aux\nS = point -M\nh = perp A BC\nD = meet h BS\nE = second h (ABC) A\nm = parallel D BC\nL = meet m BE\nw = circle B D L\nP = second w (ABC) B\nX = meet AM BS  # @aux\nt = tangent w P\nprove on_line X t"])
examples.push(["ISL 2021 G1", "isl-2021-g1", "unit A B\nC = point 0\nD = point A-B  # @aux\nP on AB\nQ = second PD (ACD) D\nR = second PC (APQ) P\nprove concurrent CD AQ BR"])
examples.push(["ISL 2021 G2", "isl-2021-g2", "cyclic U V W H\nI = circumcenter U V W\nl = tangent (UVW) U\nm = tangent (UVW) V\nn = tangent (UVW) W\no = tangent (UVW) H\nA = meet o l\nB = meet l m\nC = meet m n\nD = meet n o\nX = second BA (ACI) A\nZ = second BC (ACI) C\nY = second AD (ACI) A\nT = second CD (ACI) C\nlet AD = im((A-D)/H)\nlet DT = im((T-D)/W)\nlet AX = im((A-X)/U)\nlet CD = im((D-C)/W)\nlet DY = im((D-Y)/H)\nlet CZ = im((Z-C)/V)\nprove equal_length T X Y Z\nprove AD+DT+AX = CD+DY+CZ"])
examples.push(["ISL 2021 G7", "isl-2021-g7", "unit A B C\norder A B C\nl = internal_bisector B A C\nD on l\nU = point D+(A-D)*(D-C)/(B-C)  # @aux\nV = point D+(A-D)*(D-B)/(C-B)  # @aux\nE = meet DU AC  # @aux\nF = meet DV AB  # @aux\nm = perp_bisector B C  # @aux\nX = meet m AC\nO_1 = circumcenter A D C\nO_2 = circumcenter D X E\nprove concurrent BC EF O_1O_2"])
examples.push(["ISL 2021 G8", "isl-2021-g8", "unit U V X\nI_A = point 0  # @aux\nD = point 1  # @aux\nOmega_A = circle_center I_A D\nu = tangent Omega_A U\nv = tangent Omega_A V\nd = tangent Omega_A D\nA = meet u v\nB = meet u d\nC = meet v d\nO = circumcenter A B C  # @aux\nY = reflect X OI_A\nl = tangent Omega_A X\nm = tangent Omega_A Y\nP = foot A l\nQ = foot A m\ns = tangent (APX) P\nt = tangent (AQY) Q\nR = meet s t\ndraw (ABC) (APX) (AQY)\nassume abs2(X-O) = abs2(A-O)\nprove re((R-A)*conj(C-B)) = 0"])
examples.push(["ISL 2019 G1", "isl-2019-g1", "unit A D F G E\nB = meet AD FG\nC = meet AE FG\nl = tangent (BDF) F\nm = tangent (CEG) G\nT = meet l m\naxis = line A T\nprove parallel axis BC"])
examples.push(["ISL 2019 G3", "isl-2019-g3", "unit A B C\nA_1 on BC\nB_1 on AC\nP on AA_1\nl = parallel P AB\nQ = meet l BB_1\nD = point C+(P-B_1)*(C-A)/(B-A)  # @aux\nE = point C+(Q-A_1)*(C-B)/(A-B)  # @aux\nP_1 = meet PB_1 CD  # @aux\nQ_1 = meet QA_1 CE  # @aux\nprove cyclic P Q P_1 Q_1"])
examples.push(["ISL 2023 G5", "isl-2023-g5", "unit A B C\nO = circumcenter A B C\nl = perp B AC\nm = perp C AB\nD = second l (ABC) B\nE = second m (ABC) C\nX = meet CO AB\nY = meet BO AC\nt = radical_axis (BXD) (CYE)  # @aux\nP = meet t AO  # @aux\nprove on_circle P (BXD)\nprove on_circle P (CYE)\nprove collinear A O P"])
examples.push(["ISL 2023 G6", "isl-2023-g6", "unit A B C\norder A B C\nS = arc_midpoint B C A  # @aux\nlet h = re(A/S)\nlet k = re(B/S)\nU = point A*(1-k)/(1-h)  # @aux\nD = foot U BC\nw = centered U A\nP = second AB w A\nQ = second AC w A\nM = point_reflect D B\nN = point_reflect D C\nK = meet MP NQ\nI = second MP w P\nJ = second NQ w Q\nX = second KA (IJK) K\ncalculate (P-X)*(Q-X)/((B-X)*(C-X))"])
examples.push(["ISL 2023 G8", "isl-2023-g8", "var_real a b\nlet c = (a*b-3+3*(a+b))/(a*b-3-a-b)\nO = point 0  # @aux\nA = point 1\nB = rotate A O 120\nC = rotate B O 120\nA_1 = point (a-1)/2\nB_1 = point B*(b-1)/2\nC_1 = point C*(c-1)/2\nA_2 = meet BC_1 CB_1\nB_2 = meet CA_1 AC_1\nC_2 = meet AB_1 BA_1\nO_A = circumcenter A A_1 A_2  # @aux\nO_B = circumcenter B B_1 B_2  # @aux\nO_C = circumcenter C C_1 C_2  # @aux\npoint P\nlet x = abs2(P-O_A)-abs2(A-O_A)\nlet y = abs2(P-O_B)-abs2(B-O_B)\nlet z = abs2(P-O_C)-abs2(C-O_C)\ndraw (AA_1A_2) (BB_1B_2) (CC_1C_2)\ndraw segment A B\ndraw segment B C\ndraw segment C A\nprove (b-a)*(z-x) = (c-a)*(y-x)"])
examples.push(["ISL 2021 G5", "isl-2021-g5", "cyclic A B C D\norder A B C D\nO = circumcenter A B C\nl = internal_bisector A B C\nm = internal_bisector A D C\nB_1 = meet l AC\nD_1 = meet m AC\nu = perp D_1 AC  # @aux\nv = perp B_1 AC  # @aux\ns = perp_bisector B D_1  # @aux\nt = perp_bisector D B_1  # @aux\nO_B = meet u s\nO_D = meet v t\nassume im((D_1-B)*conj(B_1-D)) = 0\nprove im((O_B-O)*conj(O_D-O)) = 0"])
examples.push(["ISL 2019 G4", "isl-2019-g4", "unit A B C\npoint P\nA_1 = meet AP BC\nB_1 = meet BP CA\nC_1 = meet CP AB\nA_2 = point_reflect P A_1\nB_2 = point_reflect P B_1\nC_2 = point_reflect P C_1\ncalculate abs2(A_2)-1"])
const g5Rotations=`unit C E
D = point 0
point P
var_unit u v
A = point (P-u*E)/(1-u)
B = point (P-v*C)/(1-v)
let s = area_signed(BCD)+area_signed(ADE)-area_signed(ABD)-area_signed(ABP)`
examples.push(["ISL 2019 G5 · s / [CEP]", "isl-2019-g5", g5Rotations+"\ncalculate s/area_signed(CEP)"])
examples.push(["ISL 2019 G6", "isl-2019-g6", "unit A B C\norder A B C\nI = inc A B C\nD = foot I BC\nE = foot I CA\nF = foot I AB\nP Q = intersections EF (ABC) forward backward\nprove real((A-P)*(D-Q)*(Q-I)/((D-P)*(A-Q)*(P-I)))"])
// Slot numbers are persistent draft IDs. Sort only the picker.
const isl24 = [
 ["23G1", "", "CD の中点 M を原点に置き、BE の中点 N が直線 AO 上にあることを示す。", "With the midpoint M of CD at the origin, check that the midpoint N of BE lies on AO."],
 ["23G7", "", "六つの対称点から三角形 $T$ を作り、$T$ の垂心 $I$、外心 $J$ と三角形 $ABC$ の垂心 $H$ が一直線上にあることを確かめる。", "Construct triangle $T$ from the six reflected points. Check that its orthocenter $I$, its circumcenter $J$ and the orthocenter $H$ of $ABC$ are collinear."],
 ["21G4", "", "点 $T$ から直線 $DF$ に下ろした垂線の足を $H$ とする。$H$ に関して $D$ と対称な点を $K$ とし、三直線 $AC,DT,BK$ の共点性を確かめる。", "Drop the perpendicular from $T$ to $DF$ with foot $H$. Reflect $D$ in $H$ to get $K$ and check that $AC,DT,BK$ are concurrent."],
 ["19G2c", "", "三角形 $ABC$ の内心を相似変換で移して三角形 $BDF,CDE$ の内心を求める。接点 $M,N$ を通る直線が二つの内接円から切り取る弦 $MP,NQ$ の長さを比べる。", "Map the incenter of $ABC$ to the incenters of $BDF$ and $CDE$ by similarities. Compare the chords $MP$ and $NQ$ cut out by the line through the contact points $M,N$."],
 ["19G7", "", "外角の二等分線と $DI$ の交点を $X$ とする。二円の共通弦 $PQ$ が $X$ を通ることを示す。", "Let $X$ be the intersection of the external angle bisector and $DI$. We show that the common chord $PQ$ passes through $X$."],
 ["23G2b", "", "$C$ を含まない弧 $AB$ の中点を $T$ とし、$XY=T$ となるように平方根の符号を選ぶ。$P,Q$ を求め、点 $E$ が外接円 $\\omega$ 上にあることを確かめる。", "Let $T$ be the midpoint of the arc $AB$ that avoids $C$. Choose the square roots so that $XY=T$. Construct $P,Q$ and check that $E$ lies on $\\omega$."],
 ["23G3", "", "二つの角の条件から DP、CP の向きを求め、三直線 AD、PM、BC の共点性を確かめる。", "Determine the directions of DP and CP from the two angle conditions, then check that AD, PM and BC are concurrent."],
 ["23G4", "", "内角二等分線 AM と BS の交点 X が P での接線上にあることを示す。", "Intersect the internal bisector AM with BS at X and check that the tangent at P passes through X."],
 ["21G1", "", "平行四辺形の頂点 $C$ を原点とし、$CA=CB=1$ とおく。二つの円から $Q,R$ を順に求め、三直線 $CD,AQ,BR$ が一点で交わることを確かめる。", "Set $C=0$ and $CA=CB=1$. Construct $Q$ and $R$ using the two circles and check that $CD,AQ,BR$ are concurrent."],
 ["21G2b", "", "TX = YZ と AD + DT + AX = CD + DY + CZ を確かめ、二式を辺々加える。", "Check TX = YZ and AD + DT + AX = CD + DY + CZ, then add the two equalities."],
 ["21G7", "", "二つの角の条件から直線 $DE,DF$ の方向を求める。$E,F$ と外心 $O_1,O_2$ を作図し、三直線 $BC,EF,O_1O_2$ が一点で交わることを確かめる。", "Use the given angles to find the directions of $DE,DF$. Construct $E,F$ and the circumcenters $O_1,O_2$, then check that $BC,EF,O_1O_2$ are concurrent."],
 ["21G8c", "", "傍接円の三本の接線から三角形 ABC を作り、二円の交点 X、Y での接線を用いて R を求め、AR ⟂ BC を確かめる。", "Construct ABC from three tangents to the excircle. Use the tangents at X and Y to find R and check that AR is perpendicular to BC."],
 ["19G1", "", "単位円上に $A,D,F,G,E$ をとり、$B=FG\\cap AD$、$C=FG\\cap AE$ とする。二本の接線の交点 $T$ を求め、$AT\\parallel BC$ を確かめる。", "Take $A,D,F,G,E$ on the unit circle and set $B=FG\\cap AD$, $C=FG\\cap AE$. Construct the intersection $T$ of the two tangents and check that $AT\\parallel BC$."],
 ["19G3e", "", "四点 $P,Q,P_1,Q_1$ が同一円周上にあることを示す。", "Prove that $P,Q,P_1,Q_1$ lie on a common circle."],
 ["23G5", "", "直線 $AO$ と二円の根軸との交点が両方の円に載ることを確かめる。", "Intersect line $AO$ with the radical axis and check that the intersection lies on both circles."],
 ["23G6", "", "二つの回転角の和を偏角にもつ複素数を計算し、$AS$ が $\\angle BAC$ を二等分することを使って、計算結果が正の実数であることを示す。", "Calculate a product whose argument is the sum of the two turns. Use the angle bisector $AS$ to show that the product is positive."],
 ["23G8c", "partial", "三円に対する方べきの差が比例することを示し、二円の交点が第三の円にも属することを導く。", "Check a proportionality between differences of powers to show that the two intersections of two circles also lie on the third."],
 ["21G5", "", "$BD_1\\parallel DB_1$ のもとで、三点 $O_B,O,O_D$ が一直線上にあることを示す。", "Given $BD_1\\parallel DB_1$, prove that $O_B,O,O_D$ are collinear."],
 ["19G4", "unsolved", "三点 A_2、B_2、C_2 を作図し、A_2 の方べきを計算する。原題の不等式は未解決。", "Construct A_2, B_2 and C_2 and compute the power of A_2. The inequality remains unproved."],
 ["19G5d", "", "五角形 $ABCDE$ の面積の等式で、左辺から右辺を引いた値を $s$ とする。図では $P$ を直線 $CE$ から離し、$s$ を符号付き面積 $[CEP]$ で割れるようにしている。\n\n$E$ を $P$ に移す $A$ 中心の回転を $u$、$C$ を $P$ に移す $B$ 中心の回転を $v$ で表す。商を計算すると、分子に $2(uE-vC)$ が現れる。分母は $(C-E)(1-u)(1-v)$ と因数分解できる。\n\nしたがって、$P$ が直線 $CE$ 上になくても $s=0$ になるとすれば、$uE=vC$ である。逆方向の解説では、$uE=vC$ が角の条件に反することを示す。", "Let $s$ be the left side of the area identity minus the right side. In this diagram $P$ is off the line $CE$ so we can divide $s$ by the signed area $[CEP]$.\n\nLet $u$ represent the rotation about $A$ taking $E$ to $P$, and $v$ the rotation about $B$ taking $C$ to $P$. The numerator of the quotient is $2(uE-vC)$. The denominator factors as $(C-E)(1-u)(1-v)$.\n\nThus if $s=0$ with $P$ off $CE$, then $uE=vC$. The proof of the converse shows why this equality contradicts the angle condition."],
 ["19G6b", "", "三つの角を複素数の偏角で表し、$\\angle DPA+\\angle AQD$ と $\\angle QIP$ の差が $180^\\circ$ の整数倍であることを確かめる。角の範囲から差が $0$ だと分かる。", "Using complex arguments, check that the difference between $\\angle DPA+\\angle AQD$ and $\\angle QIP$ is a multiple of $180^\\circ$. The bounds on the angles force this difference to be zero."],
]
isl24.forEach(([key,progress,ja,en],j)=>{
 // Preserve slot IDs even when the picker is sorted by year.
 islExamples.set(27+j,{key,progress,ja,en,year:2000+Number(key.slice(0,2))})
})
islExamples.set(examples.length,{"key": "19G5forward", "year": 2019, "progress": "", "ja": "P を線分 CE 上にとり、A、B を垂直二等分線上にとって面積の等式を確かめる。", "en": "Choose P on CE and A and B on the perpendicular bisectors, then verify the area identity."})
examples.push(["ISL 2019 G5 ⇒", "isl-2019-g5-forward", "unit C E\nD = point 0\nP on CE\nl = bisector_perp P E  # @aux\nm = bisector_perp P C  # @aux\nA on l\nB on m\nlet s = area_signed(BCD)+area_signed(ADE)-area_signed(ABD)-area_signed(ABP)\nprove s = 0"])
islExamples.set(examples.length,{"key": "19G5reverse", "year": 2019, "progress": "partial", "ja": "面積差 $s$ を符号付き面積 $[CEP]$ で割り、$s=0$ となる場合を調べる。", "en": "Divide the area difference $s$ by the signed area $[CEP]$ to find when $s$ vanishes."})
examples.push(["ISL 2019 G5 ⇐", "isl-2019-g5-reverse", g5Rotations+"\nassume s = 0\nprove area_signed(CEP)*(u*E-v*C) = 0"])
function scopeLabel(id){
 const level=islExamples.get(id)?.progress
 if(level==='unsolved')return proofLanguage('（未解決）',' (unsolved)')
 if(level==='partial')return proofLanguage('（別途論証が必要）',' (requires further proof)')
 if(level==='indirect')return proofLanguage('（△ 作図に工夫）',' (△ indirect construction)')
 return ''
}
// The example number is a persistent draft key. Keep the old factorization
// addressable without listing it as another direction of the equivalence.
// Only the original lesson gets editorial strokes. A draft with different
// constructions must not inherit a chord or a conclusion by point name.
// An imported drawing belongs to the user's workspace. Its original
// example identifies the illustration only, never the draft to overwrite.
let importedDiagram=6
function diagramExampleIndex(){
 return index===6?importedDiagram:index
}
function lessonDiagram(){
 const id=diagramExampleIndex()
 const original=examples[id]?.[2]
 if(id===pascalExample&&code.value===original)return {unit:true,paths:'AE BF BD CE CF AD'}
 if(id===miquelExample){
  const source=typeof localizedExample==='function'?localizedExample(id,code.value):code.value
  if(source!==(typeof localizedExample==='function'?localizedExample(id,original):original))return null
  const simson=model?.kind==='collinear'&&$('aux').checked
  return {paths:'EBA FCB ECD FDA'+(simson?' MX MY MZ MW':''),
   circles:simson?[]:['(ADE)','(ABF)'],dashes:['MX','MY','MZ','MW']}
 }
 const key=islExamples.get(id)?.key
 return key&&code.value===original?lessonFigures[key]:null
}
// Paths connect existing points. Lines referenced by name stay selectable.
// circles lists the auxiliary circles that matter to the problem.
const lessonFigures={
 '19G1':{paths:'AB AC',unit:true,circles:['(BDF)','(CEG)']},
 '19G2c':{paths:'AD BE CF FD DE PQ'},
 '19G3e':{paths:'A-A_1 B-B_1 P-P_1 Q-Q_1 C-P_1 C-Q_1'},
 '19G4':{paths:'A-A_2 B-B_2 C-C_2',unit:true},
 '19G5forward':{paths:'ABCDEA AP BP CE',dashes:['CE','AP','BP'],focus:['CE']},
 '19G5d':{paths:'ABCDEA AP BP CE',dashes:['CE','AP','BP'],focus:['CE']},
 '19G5reverse':{paths:'ABCDEA AP BP CE',dashes:['CE','AP','BP'],focus:['CE']},
 '19G6b':{unit:true,paths:'PQ ID IE IF PA PD QA QD'},
 '19G7':{unit:true,paths:'DR AR PX DX ABCA EF',focus:['PX','DX'],circles:['(PCE)','(PBF)']},
 '21G1':{paths:'AP BC DA PD PC',circles:['(ACD)','(APQ)']},
 '21G2b':{unit:true,paths:'BX BZ AY CT',circles:['(ACI)']},
 '21G4':{unit:true,paths:'BE BF'},
 '21G5':{unit:true,paths:'AC B-D_1 D-B_1 O_B-O_D O_B-B O_B-D_1 O_D-D O_D-B_1',focus:['O_B-O_D']},
 '21G7':{paths:'AX BX EF DE DF'},
 '21G8c':{"unit": true, "paths": "AB BC CA BU CV AX AY AP AQ XP YQ RP RQ AR", "dashes": ["BU", "CV", "RP", "RQ"], "focus": ["AR", "BC"]},
 '23G1':{unit:true,paths:'ABCDEA BE'},
 '23G2b':{paths:'ABCA SQ BD CQ DQ'},
 '23G3':{unit:true,paths:'ABCDA PD PC PM DB AM AC',dashes:['DB','AM','AC']},
 '23G4':{unit:true,paths:'BS BL AM',focus:['AM','BS']},
 '23G5':{unit:true,paths:'CX BY AP',focus:['AP'],circles:['(BXD)','(CYE)']},
 '23G6':{unit:true,paths:'MN MI NJ KX BX CX PX QX',circles:['(IJK)']},
 '23G7':{paths:'PQRP UP ZP YR'},
 '23G8c':{paths:"A_1-B_1-C_1-A_1 B-A_2 C-A_2 A-B_2 C-B_2 A-C_2 B-C_2"}
}
function illustration25(){
 return lessonDiagram()?.paths?.match(/\S+/g)||[]
}
const g5Directions=['19G5forward','19G5reverse']
const referenceKey='19G5d'
const lessonId=key=>[...islExamples.keys()].find(i=>islExamples.get(i).key===key)
function direction25(key){
 const line=english?'P lies on segment CE':'P が線分 CE 上'
 const area=english?'area identity':'面積の等式'
 return (key===g5Directions[0]?[line,area]:[area,line]).join(' ⇒ ')
}
function title25(id){
 const key=islExamples.get(id)?.key
 if(g5Directions.includes(key))return 'ISL 2019 G5 · '+direction25(key)+scopeLabel(id)
 if(key===referenceKey)return english?'2019 G5 · The area ratio (reference)':'2019 G5 · 面積差の計算（参考）'
 return examples[id][0]+scopeLabel(id)
}
// The select owns the draft IDs, groups and labels. The two columns only
// change how they are reached, never how a sample or a draft is restored.
function setupPicker28(){
 const select=$('example'),bar=el('div'),trigger=button(''),panel=el('div')
 const groups=el('div'),items=el('div'),workspace=english?'Workspace':'作業中の図'
 bar.id='switch28';trigger.id='example28';panel.id='picker28'
 groups.id='groups28';items.id='items28'
 panel.dataset.localized=trigger.dataset.localized=''
 select.tabIndex=-1;select.setAttribute('aria-hidden','true')
 trigger.setAttribute('aria-haspopup','menu')
 trigger.setAttribute('aria-controls',groups.id)
 trigger.setAttribute('aria-expanded','false')
 groups.setAttribute('role','menu')
 groups.setAttribute('aria-label',select.getAttribute('aria-label'))
 items.setAttribute('role','menu')
 panel.hidden=true
 panel.append(groups,items)
 select.after(bar);bar.append(trigger,$('problem'));document.body.append(panel)

 function title(option){
  if(!option)return select.title
  const id=Number(option.value)
  if(id===6)return workspace
  if(g5Directions.includes(islExamples.get(id)?.key))return examples[id][0]+scopeLabel(id)
  return option.text
 }
 function sync(){
  trigger.replaceChildren(el('span',title(select.selectedOptions[0])))
  trigger.title=select.title
  trigger.setAttribute('aria-label',select.getAttribute('aria-label')+' · '+select.title)
 }
 new MutationObserver(sync).observe(select,{childList:true})
 sync()

 let active,timer
 function close(focus=false){
  clearTimeout(timer)
  panel.hidden=true
  trigger.setAttribute('aria-expanded','false')
  if(focus)trigger.focus({preventScroll:true})
 }
 function choice(option,label){
  const entry=button('',()=>{
   close(true)
   select.value=option.value
   select.dispatchEvent(new Event('change',{bubbles:true}))
  })
  entry.tabIndex=-1
  entry.dataset.slot=option.value
  entry.setAttribute('role','menuitemradio')
  entry.setAttribute('aria-checked',String(option.selected))
  entry.setAttribute('aria-label',option.value==='6'?label:option.text)
  const [name,detail]=label.split(' · ')
  entry.append(el('span',name))
  if(detail)entry.append(el('small',detail))
  return entry
 }
 function show(row,group){
  if(active===row)return
  if(items.contains(document.activeElement))row.focus()
  active?.setAttribute('aria-expanded','false')
  active=row
  row.setAttribute('aria-expanded','true')
  items.setAttribute('aria-label',group.label)
  const prefix=group.label+' '
  items.replaceChildren(...Array.from(group.children,option=>choice(option,
   option.text.startsWith(prefix)?option.text.slice(prefix.length):option.text)))
  items.scrollTop=0
 }
 function enter(){
  (items.querySelector('[aria-checked=true]')||items.firstElementChild)?.focus()
 }
 function groupRow(group){
  if(group.children.length===1&&group.firstChild.value==='6')return choice(group.firstChild,english?'Resume draft':'下書きに戻る')
  const row=button(group.label,()=>show(row,group))
  row.tabIndex=-1
  row.setAttribute('role','menuitem')
  row.setAttribute('aria-haspopup','menu')
  row.setAttribute('aria-expanded','false')
  row.setAttribute('aria-controls',items.id)
  // Ignore transient rows crossed diagonally on the way to a problem.
  row.onpointerenter=e=>{
   if(e.pointerType==='mouse')timer=setTimeout(()=>show(row,group),95)
  }
  row.onpointerleave=()=>clearTimeout(timer)
  return row
 }
 function place(){
  const rect=trigger.getBoundingClientRect(),left=rect.x+(rect.width-groups.offsetWidth)/2
  panel.style.left=Math.max(6,Math.min(innerWidth-panel.offsetWidth-6,left))+'px'
  panel.style.top=rect.bottom+5+'px'
 }
 function open(){
  hideMenu()
  const data=Array.from(select.querySelectorAll('optgroup')).filter(group=>
   group.firstChild?.value!=='6'||(index!==6&&drafts.get(6)?.source.trim()))
  const fresh=button(english?'New drawing':'新規作図',()=>{close(true);newProject()})
  fresh.id='newDrawing';fresh.tabIndex=-1;fresh.setAttribute('role','menuitem')
  groups.replaceChildren(fresh,...data.map(groupRow))
  const current=data.findIndex(g=>g.querySelector('option:checked'))
  const row=groups.children[current+1]||groups.children[1]
  const i=row.hasAttribute('aria-haspopup')?Math.max(0,current):0
  show(groups.children[i+1],data[i])
  trigger.setAttribute('aria-expanded','true')
  panel.hidden=false
  place()
  row.focus()
 }
 trigger.onclick=()=>panel.hidden?open():close(true)
 trigger.onkeydown=e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault()
   open()
  }
 }
 panel.onkeydown=e=>{
  e.stopPropagation()
  const row=e.target,key=e.key,list=row.parentElement
  const choices=Array.from(list.children),i=choices.indexOf(row)
  if(key==='Tab')return close(true)
  e.preventDefault()
  if(key==='Escape')return close(true)
  if(key==='ArrowLeft')return active.focus()
  if(key==='ArrowRight'||key==='Enter'||key===' '){
   if(row.hasAttribute('aria-haspopup')){row.click();enter()}
   else if(key!=='ArrowRight')row.click()
   return
  }
  const next={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:choices.length-1}[key]
  if(next===undefined)return
  const target=choices[(next+choices.length)%choices.length]
  target.focus()
  if(target.hasAttribute('aria-haspopup'))target.click()
 }
 document.addEventListener('pointerdown',e=>{
  if(!panel.hidden&&!panel.contains(e.target)&&!trigger.contains(e.target))close()
 })
 window.addEventListener('resize',()=>{
  // Menus attached to a click or a toolbar may no longer have a visible anchor.
  if(!menu.hidden)hideMenu()
  if(!panel.hidden)place()
 })
}

function buildPicker(){
 const select=$('example')
 select.textContent=''
 function group(label,ids){
  if(!ids.length)return
  const node=document.createElement('optgroup')
  node.label=label
  for(const id of ids)node.append(new Option(title25(id),String(id)))
  select.append(node)
 }
 group(english?'Examples':'例題',featured)
 const years=new Set([...islExamples.values()].map(m=>m.year))
 for(const year of [...years].sort((a,b)=>b-a)){
  const keys=[...islExamples.keys()].filter(id=>islExamples.get(id).year===year&&islExamples.get(id).key!==referenceKey)
  group('ISL '+year,keys.sort((a,b)=>islExamples.get(a).key.localeCompare(islExamples.get(b).key)))
 }
 // A hidden option preserves the native select's current label for old drafts.
 if(islExamples.get(index)?.key===referenceKey){
  const ref=new Option(title25(index),String(index))
  ref.hidden=true;select.append(ref)
 }
 group(english?'Workspace':'作業用',[6])
 group(english?'Previous drafts':'以前の下書き',[...drafts.keys()].filter(id=>id===retiredG6||id!==6&&id<27&&!featured.includes(id)&&examples[id]))
 select.value=String(index)
 select.title=title25(index)
}
let studyPage='',guided=false,readingPosition=null
function rememberReading(){
 if(!studyPage)return
 const node=$('reading25')
 readingPosition={page:studyPage,offset:node.scrollTop,ratio:node.scrollTop/Math.max(1,node.scrollHeight-node.clientHeight)}
}
const lessonPages=['problem','python','finish']
const labels25=()=>english?['Problem','Method','Conclusion']:['問題','解法と計算','結論']
function sourceOnly25(key){
 const item=globalThis.lessons25?.[key]
 return item?.linkOnly&&!item.ja&&!item.en
}
function syncStudy25(){
 if(typeof Option==='undefined')return
 const entry=islExamples.get(index),edited=code.value!==localizedExample(index,examples[index][2])
 const problemButton=$('problem')
 problemButton.hidden=!entry
 const sourceOnly=sourceOnly25(entry?.key)
 problemButton.textContent=sourceOnly?(english?'Source':'問題の出典'):(english?'Problem & notes':'問題と解説')
 // Distinguish the direction even when a narrow header truncates the title.
 let goalLabel=''
 if(entry){
  goalLabel=english?'Goal in this code':'このコードで示すこと'
  if(!edited&&g5Directions.includes(entry.key))goalLabel=direction25(entry.key)
  if(!edited&&entry.key===referenceKey)goalLabel=english?'Reference calculation':'参考計算'
 }
 // The same source may have different premises in a restored draft.
 if(model?.kind==='calculate')goalLabel=english?'Expression':'計算する式'
 const notes=[]
 if(edited&&sourceOnly)notes.push(english?'The diagram and calculations use your edited code.':'編集したコードで図を描き、計算します。')
 else if(entry&&edited)notes.push(english?
  'The diagram and calculations reflect your edits. The problem and solution still refer to the original example.':
  '編集したコードで図を描き、計算します。問題文と解説は元の例題のままです。')
 if(entry&&constructionMode!=='problem'){
  const mode=constructionMode==='strict'?(english?'All lines':'全て検証'):(english?'Except marked lines':'指定した行以外を検証')
  goalLabel+=' · '+mode
  if(!sourceOnly)notes.push(english?
   'These notes check only the steps added in the solution. Your setting is “'+mode+'”. See Settings → Check constructions.':
   '解説とは検証の範囲が異なる。現在の設定は「'+mode+'」。「設定」→「作図可能性の検証」で「指定した行のみ検証」を選ぶと解説と同じになる。')
 }
 $('goalLabel').textContent=action28()?goalLabel:''
 $('edited25').hidden=!notes.length
 $('edited25').textContent=notes.join(english?' ':'')
 if(entry&&edited){
  const reset=button(english?'Reset this example':'この例題を元に戻す',resetLessonDraft)
  reset.id='resetLessonDraft'
  $('edited25').append(reset)
 }
 if(guided&&((index!==0&&index!==6)||edited))guide25(false)
}
function paragraph25(source){
 const p=el('p')
 if(/^\$\$[^$]+\$\$$/.test(source.trim()))p.className='equation25'
 // Keep prose as text, including angle brackets. The offline math renderer
 // falls back to the original TeX when the expression is unsupported.
 const tokens=source.matchAll(/(\$\$|\$)([\s\S]+?)\1/g)
 let start=0
 for(const match of tokens){
  p.append(source.slice(start,match.index))
  const display=match[1]==='$$'||source.trim()===match[0]
  const wrapper=el('span',null,display?'display25':'inline25')
  wrapper.append(renderMath(match[2].trim(),display?'display':'inline'))
  p.append(wrapper)
  start=match.index+match[0].length
 }
 p.append(source.slice(start))
 return p
}
// A formula may become wider than the reader after zoom or rotation.
// Measure on the typeset math, not on the width of the TeX source.
function fitLessonMath(){
 const text=$('paragraphs25')
 if(!text.clientWidth)return
 const boxes=Array.from(text.querySelectorAll('.inline25'))
 const available=text.clientWidth
 const wide=boxes.map(box=>box.firstElementChild.getBoundingClientRect().width>available)
 boxes.forEach((box,i)=>box.classList.toggle('wide25',wide[i]))
}
if(typeof ResizeObserver!=='undefined'){
 new ResizeObserver(fitLessonMath).observe($('paragraphs25'))
 document.fonts?.addEventListener('loadingdone',fitLessonMath)
}
function lesson25(page='problem'){
 const entry=islExamples.get(index)
 if(!entry)return
 const {key,year}=entry,record=globalThis.lessons25?.[key],data=record?.[english?'en':'ja']
 const reference=key===referenceKey
 if(sourceOnly25(key))page='problem'
 const tabs=$('tabs25'),text=$('paragraphs25'),links=$('directions25')
 studyPage=page
 $('pdf25').textContent=english?'Official PDF ↗':'公式問題集 ↗'
 const source=reference?globalThis.lessons25?.['19G5forward']:record
 $('pdf25').href=/^https:\/\//i.test(source?.url)?source.url:
  'https://www.imo-official.org/assets/documents/problems/'+year+'/IMO'+year+'SL.pdf'
 const title=data?.title||title25(index)
 $('topic25').replaceChildren(...paragraph25(title).childNodes)
 $('work25').textContent=english?'Code & proof':'コード・証明へ'
 tabs.hidden=reference||!data
 tabs.replaceChildren()
 $('reading25').removeAttribute('aria-labelledby')
 if(!tabs.hidden){
  const labels=entry.progress==='unsolved'
   ?(english?['Problem','Construction','What remains']:['問題','作図と計算','未解決の部分'])
   :labels25()
  labels.forEach((label,i)=>{
   const k=lessonPages[i],active=page===k
   const tab=button(label,()=>{lesson25(k);$('tab25-'+k).focus()})
   tab.id='tab25-'+k;tab.setAttribute('role','tab')
   tab.setAttribute('aria-controls','reading25')
   tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1
   if(active)$('reading25').setAttribute('aria-labelledby',tab.id)
   tabs.append(tab)
  })
 }
 text.replaceChildren()
 const citation='IMO Shortlist '+year+' '+key.match(/G[0-9]+/)[0]
 const linked=page==='problem'&&record?.linkOnly
 const credit=linked?(english?'Official source':'出典'):page==='problem'&&data?.problem?.length
  ?(english?'Original problem':'日本語訳　Mr.ComplexBash')
  :(english?'Notes by Mr.ComplexBash':'解説　Mr.ComplexBash')
 text.append(el('small',citation+' · '+credit,'minor'))
 if(linked){
  text.append(el('p',english?'Open the official PDF above for the problem statement.':'問題文は上の「公式問題集」から確認できます。'))
 }else if(data?.[page]?.length){
  for(const part of data[page])text.append(paragraph25(part))
  if(key==='22G6'&&page==='python'){
   const commands=examples[index][2].split('\n').slice(-2).map(line=>line.split('#')[0].trim())
   text.append(el('code',commands.join('\n'),'lessonCommands'))
  }
 }else{
  // An installation without the lessons script can still open saved work.
  if(!reference)text.append(el('small',english?'Lesson unavailable · Summary only':'解説を読み込めないため概要のみ表示'))
  for(const part of (english?entry.en:entry.ja).split('\n\n'))text.append(paragraph25(part))
 }
 links.replaceChildren()
 if(reference||g5Directions.includes(key)){
  for(const other of g5Directions){
   if(other!==key)links.append(button(direction25(other),()=>switchSample(lessonId(other))))
  }
  if(!reference)links.append(button(english?'Calculate s / [CEP]':'参考計算 · s / [CEP]',()=>switchSample(lessonId(referenceKey))))
 }
 fitLessonMath()
 $('reading25').scrollTop=0
}
function studyView(view='',page){
 rememberReading()
 if(widePanel)widen(widePanel)
 if(view)guide25(false)
 const reading=view==='reading',intro=view==='intro'
 document.body.classList.toggle('reading25',reading)
 document.body.classList.toggle('intro25',intro)
 $('intro25').hidden=!intro;$('lesson25').hidden=!reading
 $('problem').setAttribute('aria-expanded',String(reading))
 studyPage=''
 if(intro){
  const demo=index===0&&code.value===localizedExample(0,examples[0][2])
  $('coverTitle28').textContent=demo?examples[0][0]:'Mr.ComplexBash'
  $('question28').textContent=demo?(english?'Are X, Y and Z collinear?':'X、Y、Z は一直線上に並ぶか'):$('filename').textContent
  $('context28').textContent=demo?(english?'P lies on the circumcircle of ABC. Drop perpendiculars from P to BC, CA and AB. Their feet are X, Y and Z.':'△ABC の外接円上の点 P から、直線 BC、CA、AB に下ろした垂線の足を、それぞれ X、Y、Z とする。'):(english?'Close to return to your work.':'× で作業に戻る。')
  $('try25').focus({preventScroll:true})
 }
 if(reading){lesson25(page);$('work25').focus({preventScroll:true})}
 if(view){
  activate('select')
  document.scrollingElement.scrollLeft=0
 }
}
function selectPane25(pane){
 document.body.dataset.pane=pane
 for(const btn of $('panes25').querySelectorAll('[data-pane]'))btn.setAttribute('aria-pressed',String(btn.dataset.pane===pane))
}
function work25(){
 studyView()
 selectPane25('proof')
 document.body.classList.remove('hideLeft','hideRight')
 $('proveHere').focus({preventScroll:true})
}
// Reopen the user's draft in each workspace, even when launched from Help.
const simsonLabel25=()=>english?'Try the Simson line':'シムソンの定理を試す'
function trySimson25(){
 switchSample(0)
 work25()
 if(code.value===localizedExample(0,examples[0][2]))guide25(true)
 else notice(english?'Draft restored. To start over, choose File → Restore example.':'下書きを復元しました。最初から試すには「ファイル」→「例題に戻す」を選んでください。')
}
function drawOwn25(){
 switchSample(6)
 work25()
 if(!code.value.trim())guide25(true)
}
function guide25(show){
 guided=show
 const demo=show&&index===0
 document.body.classList.toggle('demo25',demo)
 document.body.classList.toggle('draw25',show&&!demo)
 $('guide25').hidden=!show
 controls()
 if(!show)return
 const result=$('result'),action=$('guideAction25')
 const welcome=show==='welcome'&&index===6
 action.hidden=!welcome&&!(demo&&result.classList.contains('good'))
 if(!action.hidden){
  action.textContent=welcome?simsonLabel25():$('draw25').textContent
  action.onclick=welcome?trySimson25:drawOwn25
 }
 let text=code.value.trim()?(english?'Use “Set goal” to choose what to prove.':'「目標を設定」で証明したい関係を選びます。'):
  (english?'Tap “Place a triangle”, then “Set goal”.':'「三角形を置く」をタップし、「目標を設定」で証明したい関係を選びます。')
 if(!code.value.trim()&&globalThis.matchMedia?.('(min-width: 720px)').matches)
  text=english?'In the proof panel, click “Place a triangle”, then “Set goal”.':'証明欄で「三角形を置く」を押し、「目標を設定」で証明したい関係を選びます。'
 if(welcome)text=english?'New here? Move a point in an example, then prove what you observe.':'例題の点を動かして、気づいたことを証明してみましょう。'
 if(demo){
  text=english?'Drag P around the circle. Do X, Y and Z stay collinear? Click “Prove” to check.':'円周上で P を動かしても、X、Y、Z は一直線上に並ぶでしょうか。「証明する」で確かめてみましょう。'
  if(result.classList.contains('good'))text=english?'X, Y and Z are collinear for every position of P on the circle.':'仮定を満たすどの配置でも、X、Y、Z は一直線上に並びます。'
  else if($('pending').childElementCount)text=english?'This proof assumes the conditions listed above. Open each one for details.':'この証明では上の条件を仮定しています。各項目を開くと理由を確認できます。'
  else if(result.classList.contains('warn')||result.classList.contains('error'))text=english?'The proof was inconclusive. The points may still be collinear.':'証明できませんでした。反例が見つかったとは限りません。'
  else if(!job&&retry28)text=english?'Click Retry to start again.':'「再実行」で証明をやり直せます。'
  else if(job)text=english?'Click Stop to cancel.':'「中断」で計算を止められます。'
 }
 $('guideText25').textContent=text
}
function setupStudy25(first){
 const en=english
 $('codeLabel28').textContent=en?'Code':'コード'
 // Move the same button, including its state and handlers. On small screens
 // it stays available across Code, Proof and Coordinates.
 const narrow=matchMedia('(max-width:719px)')
 const proofBar=$('proveHere').parentElement
 function placeAction(){
  const control=$('proveHere'),focused=document.activeElement===control
  if(narrow.matches&&widePanel)selectPane25(widePanel)
  const dock=narrow.matches&&widePanel!=='proof'
  const bar=dock?$('panes25'):proofBar
  if(control.parentElement===bar)return
  bar.insertBefore(control,dock?null:$('wide-proof'))
  if(focused)control.focus({preventScroll:true})
 }
 for(const [pane,label] of [['left',en?'Code':'コード'],['proof',en?'Proof':'証明'],['top',en?'Coordinates':'座標']]){
  const item=button(label,()=>selectPane25(pane))
  item.dataset.pane=pane;item.setAttribute('aria-controls',pane)
  $('panes25').append(item)
 }
 placeAction()
 narrow.addEventListener('change',placeAction)
 new MutationObserver(placeAction).observe($('proof'),{attributes:true,attributeFilter:['class']})
 selectPane25('proof')
 $('try25').textContent=en?'Try an example':'例題を試す'
 $('draw25').textContent=en?'Draw your own':'自分で作図する'
 for(const id of ['dismiss25','closeIntro25']){
  $(id).title=en?'Close':'閉じる'
  $(id).setAttribute('aria-label',$(id).title)
 }
 $('closeIntro25').onclick=()=>studyView()
 $('dismiss25').onclick=()=>guide25(false)
 $('try25').onclick=trySimson25
 $('draw25').onclick=drawOwn25
 $('problem').onclick=()=>{
  studyView('reading',readingPosition?.page)
  $('reading25').scrollTop=readingPosition?.offset||0
 }
 $('work25').onclick=work25
 $('tabs25').onkeydown=e=>{
  const n=lessonPages.indexOf(studyPage)
  const k={ArrowLeft:(n+2)%3,ArrowRight:(n+1)%3,Home:0,End:2}[e.key]
  if(k!==undefined){e.preventDefault();$('tabs25').children[k].click()}
 }
 new MutationObserver(()=>{if(guided)guide25(guided)}).observe($('result'),{childList:true,attributes:true})
 // Only a language switch should reopen the same reading position on load.
 const key=storageKey+'.languageView'
 $('lang').addEventListener('click',()=>{
  rememberReading()
  const state={index,studyPage,readingPosition,intro:!$('intro25').hidden,guided,pane:document.body.dataset.pane}
  try{sessionStorage.setItem(key,JSON.stringify(state))}catch{}
 },true)
 let resume
 try{resume=JSON.parse(sessionStorage.getItem(key));sessionStorage.removeItem(key)}catch{}
 if(resume?.intro)studyView('intro')
 else if(resume?.index===index){
  if(['left','proof','top'].includes(resume.pane))selectPane25(resume.pane)
  if(lessonPages.includes(resume.readingPosition?.page))readingPosition=resume.readingPosition
  if(lessonPages.includes(resume.studyPage)&&islExamples.has(index)){
   studyView('reading',resume.studyPage)
   const node=$('reading25')
   node.scrollTop=(readingPosition?.ratio||0)*(node.scrollHeight-node.clientHeight)
  }
  if(resume.guided)guide25(resume.guided)
 }else if(first&&index===6&&!code.value.trim())guide25('welcome')
}
const storageKey='complexgeo.v16'
const defaultConstructionMode='problem'
let constructionMode=defaultConstructionMode
const past=[],future=[],drafts=new Map()
let index=0,lastInput=0,timerSave,timerNotice,customName='',composing=false
function notice(t){
 $('notice').textContent=t;clearTimeout(timerNotice)
 timerNotice=setTimeout(()=>{$('notice').textContent=''},5000)
}
function snapshot(){
 return {format:16,construction_mode:constructionMode,index,source:code.value,goalLine:selectedGoalLine,customName,
  ...(index===6&&importedDiagram!==6?{diagramIndex:importedDiagram}:{}),
  angles:angles.slice(),angleValues:[...angleValues],variableValues:[...variableValues],moves:[...moves],labels:[...labels],
  styles:[...styles],invisible:[...invisible],x,y,zoom,aux:$('aux').checked}
}
let clearingHistory=false
function clearHistory(){
 if(!confirm(english?
  'Delete the current drawing, all drafts (including edited examples), and the undo history from this browser? This cannot be undone. Your settings and downloaded files will be kept.':
  'このブラウザから、現在の作図、例題の編集を含むすべての下書き、編集履歴を削除しますか？ この操作は取り消せません。設定とダウンロード済みのファイルは残ります。'))return
 try{
  localStorage.removeItem(storageKey)
  for(const key of copyKeys())localStorage.removeItem(key)
  localStorage.setItem(historyKey,tabKey)
 }
 catch{notice(english?'Could not delete drafts.':'下書きを削除できませんでした。');return}
 // A reload also discards the editor’s native undo stack. Do not save on pagehide.
 clearingHistory=true
 clearTimeout(timerSave)
 drafts.clear();past.length=0;future.length=0
 location.reload()
}
// Each tab compares its edits with the versions it actually loaded. Never
// replace all drafts with a potentially stale copy of the in-memory map.
const historyKey=storageKey+'.history',copyPrefix=storageKey+'.copy.'
const tabKey=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
// Navigation does not affect the drawing or create a conflict copy. Track
// its own baseline so a stale tab cannot roll back another tab's selection.
const draftBase=new Map(),draftGoals=new Map()
let historyGeneration='',lastVisited=6
function copyKeys(){
 const keys=[]
 for(let i=0;i<localStorage.length;i++){
  const key=localStorage.key(i)
  if(key?.startsWith(copyPrefix))keys.push(key)
 }
 return keys
}
function conflictMenu(){
 try{
  const copies=copyKeys().map(k=>JSON.parse(localStorage.getItem(k)))
   .filter(c=>c?.generation===historyGeneration).sort((a,b)=>b.time-a.time)
  if(!copies.length)return []
  return [[isEnglish()?'Download conflicting drafts':'競合した下書きをダウンロード',()=>{
   showMenu($('file'),copies.map(({draft,time})=>[
    draft.customName||examples[draft.index]?.[0]||(isEnglish()?'Drawing':'作図'),
    ()=>download(new Blob([JSON.stringify(draft,null,2)],{type:'application/json'}),'json','Mr.ComplexBash-'+draft.index+'-'+time),
    new Date(time).toLocaleString(isEnglish()?'en':'ja')
   ]))
  },String(copies.length)]]
 }catch{return []}
}
function drawingKey(s){
 const source=typeof localizedExample==='function'?localizedExample(s.index,s.source):s.source
 return JSON.stringify([source,s.construction_mode??'legacy',s.customName||'',s.diagramIndex,s.angles,s.moves,
  s.angleValues||[],s.variableValues||[],s.labels,s.styles,s.invisible,s.x,s.y,s.zoom,s.aux])
}
// A reference picks up future revisions without coupling the code to an
// obsolete figure. Only local storage uses references. JSON files are complete.
function storageDraft(s){
 if(s.index!==6&&s.index!==retiredG6&&!s.customName&&drawingKey(s)===drawingKey(sample(s.index)))
  return {index:s.index,builtin:true,goalLine:s.goalLine||0}
 return s
}
function loadDraft(s){
 if(s.builtin===true&&s.source===undefined)return {...sample(s.index),goalLine:s.goalLine||0}
 return localLessonDraft(validate(s))
}
function readDrafts(){
 const saved=JSON.parse(localStorage.getItem(storageKey))
 return saved&&(saved.generation||'')===historyGeneration?saved:null
}
function loadLocal(){
 historyGeneration=localStorage.getItem(historyKey)||''
 const saved=readDrafts()
 if(!saved)return
 for(const [id,slot] of saved.drafts){
  if(!Number.isInteger(id)||!examples[id]||slot?.index!==id)continue
  try{
   const draft=loadDraft(slot)
   drafts.set(id,draft)
   draftBase.set(id,drawingKey(draft))
   draftGoals.set(id,draft.goalLine||0)
  }catch{notice(isEnglish()?'Could not restore a draft.':'一部の下書きを復元できませんでした。')}
 }
 if(drafts.has(saved.index))index=lastVisited=saved.index
}
function saveLocal(){
 if(clearingHistory)return
 clearTimeout(timerSave)
 const status=$('saved'),en=isEnglish()
 try{
  if((localStorage.getItem(historyKey)||'')!==historyGeneration){
   status.textContent=en?'History cleared in another tab. Save with Ctrl+S and reload.':'別のタブで履歴が削除されました。Ctrl+S で保存してから再読み込みしてください。'
   return
  }
  const saved=readDrafts(),merged=new Map(saved?.drafts),accepted=new Map()
  drafts.set(index,snapshot())
  let conflict=false,write=!saved||index!==lastVisited
  for(const [id,s] of drafts){
   const key=drawingKey(s),base=draftBase.get(id),slot=merged.get(id)
   const unchanged=base===key||(!base&&drawingKey(sample(id))===key)
   const moved=(s.goalLine||0)!==(draftGoals.get(id)||0)
   if(unchanged&&slot&&!moved&&id!==index)continue
   const remote=slot&&drawingKey(loadDraft(slot))
   // Ignore stale copies on tab close, including a never-edited blank desk.
   if(remote!==base&&remote!==key&&slot&&(base||remote!==drawingKey(sample(id)))){
    if(unchanged)continue
    const copyKey=copyPrefix+tabKey+'.'+id
    const prior=JSON.parse(localStorage.getItem(copyKey))
    if(!prior||drawingKey(prior.draft)!==key)
     localStorage.setItem(copyKey,JSON.stringify({draft:s,time:Date.now(),generation:historyGeneration}))
    conflict=true
    continue
   }
   if(!unchanged)write=true
   const next=storageDraft(s)
   if(id===index&&(!slot||next.builtin!==slot.builtin))write=true
   if(moved&&(s.goalLine||0)!==(slot?.goalLine||0))write=true
   if(unchanged&&slot&&!moved)merged.set(id,{...next,goalLine:slot.goalLine||0})
   else merged.set(id,next)
   accepted.set(id,key)
  }
  if(write)localStorage.setItem(storageKey,JSON.stringify({index,generation:historyGeneration,drafts:[...merged]}))
  for(const [id,key] of accepted){
   draftBase.set(id,key)
   draftGoals.set(id,drafts.get(id).goalLine||0)
  }
  lastVisited=index
  status.textContent=conflict?(en?'Draft conflict. Download this copy from File.':'下書きが競合しました。「ファイル」から別の版をダウンロードできます。'):''
 }catch{status.textContent=en?'Could not autosave. Use Ctrl+S.':'自動保存できません。Ctrl+S で保存してください。'}
}
function scheduleSave(){
 clearTimeout(timerSave)
 timerSave=setTimeout(()=>{
  // Serialize scheduled writes where possible. Explicit saves and pagehide
  // stay synchronous so the browser can safely close immediately afterwards.
  const locks=globalThis.navigator?.locks
  if(locks)locks.request(storageKey,saveLocal).catch(()=>saveLocal())
  else saveLocal()
 },350)
}
function checkpoint(typing=false){
 const now=Date.now(),s=snapshot()
 if(typing&&lastInput&&now-lastInput<550&&past.length>1)past.pop()
 past.push(s);lastInput=typing?now:0
 if(past.length>150)past.shift()
 future.length=0;scheduleSave()
}
function followGoalEdit(){
 const rows=code.value.split('\n'),i=cursor()
 const previous=past.at(-1)
 if(selectedGoalLine&&previous?.index===index){
  // An edit above the selected expression shifts all lines in the unchanged
  // suffix, even if another goal now occupies the old line number.
  const old=previous.source.split('\n'),delta=rows.length-old.length
  if(delta&&selectedGoalLine+delta>=i&&
     old.slice(selectedGoalLine-1).every((line,j)=>rows[selectedGoalLine+delta-1+j]===line)){
   selectedGoalLine+=delta
   return
  }
 }
 if(proofLine(rows[i-1]))selectedGoalLine=i
}
function changed(typing=false){
 if(typing&&anglePicking())activate('select')
 if(typing)followGoalEdit()
 const previous=model
 update()
 if(Array.isArray(model.objects.get('Mr'))&&!Array.isArray(previous?.objects.get('Mr')))mr.named()
 retainGuide(previous)
 // Once a valid edit removes a definition, a later object with the same name
 // must not inherit its hidden state. Keep preferences during incomplete input.
 if(typing&&!model.warning){
  for(const n of invisible){
   if(n!==guideKey(model)&&!model.objects.has(n)&&!model.extra.has(n)&&!model.hiddenLines.has(n)&&!model.figure(n))invisible.delete(n)
  }
 }
 checkpoint(typing)
}
function validate(s){
 const pair=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)
 if(s.construction_mode!==undefined&&!['legacy','strict','problem'].includes(s.construction_mode))throw Error('Invalid construction mode')
 const entries=(list,valid)=>Array.isArray(list)&&list.every(row=>
  Array.isArray(row)&&row.length===2&&typeof row[0]==='string'&&valid(row[1]))
 const style=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&
  (v.color===undefined||typeof v.color==='string'&&/^#[\da-f]{6}$/i.test(v.color))&&
  (v.width===undefined||['number','string'].includes(typeof v.width)&&/^[1-6](\.5)?$/.test(v.width))&&
  (v.pattern===undefined||['','6 4','2 4','10 4 2 4'].includes(v.pattern))
 if(s.format!==16||typeof s.source!=='string'||!Array.isArray(s.angles)||s.angles.length!==4||
  !s.angles.every(Number.isFinite)||!pair([s.x,s.y])||!Number.isFinite(s.zoom)||s.zoom<=0||
  (s.aux!==undefined&&typeof s.aux!=='boolean')||
  !entries(s.angleValues??[],Number.isFinite)||!entries(s.variableValues??[],pair)||
  !entries(s.moves,pair)||!entries(s.labels,pair)||!entries(s.styles,style)||
  !Array.isArray(s.invisible)||!s.invisible.every(n=>typeof n==='string'))throw Error('作図ファイルの形式が不正')
 return s
}
// Only migrate the untouched built-in drawing in local storage, never an imported file.
// Before local references, opening an example made a full private copy.
// Match both the old source and every diagram choice before replacing it.
function previousLesson(s){
 const id=s.index,key=islExamples.get(id)?.key
 if(id!==1&&!['19G4','22G7','23G2b','23G5','23G6','23G8c'].includes(key))return
 const old=sample(id)
 if(id===1)old.source=old.source.split('\n#')[0].trimEnd()
 if(key==='19G4')old.source=old.source.replace(/A_2/g,'X').replace(/B_2/g,'Y').replace(/C_2/g,'Z')
 if(key==='23G5'){
  old.source=old.source.replace('t = radical_axis (BXD) (CYE)  # @aux\nP = meet t AO  # @aux','P = point (A^2+B*C)/(B+C)  # @aux')
  old.invisible=[]
 }
 if(key==='23G6')old.source=old.source.replace('calculate (P-X)*(Q-X)/((B-X)*(C-X))','prove real((P-X)*(Q-X)/((B-X)*(C-X)))')
 if(key==='23G2b'){
  old.angles=[63,107,152].map(t=>t*Math.PI/180).concat(initial[3])
  old.moves=['X','Y','Z'].map((n,i)=>[n,[unitRadius*Math.cos(old.angles[i]),-unitRadius*Math.sin(old.angles[i])]])
  Object.assign(old,{labels:[],x:0,zoom:1.38})
 }
 if(key==='22G7'||key==='23G8c'){
  const rename=n=>key==='22G7'?n.replace(/([ABC])'/g,'$1_1'):
   n.replace(/([ABC])_1/g,"$1'").replace(/([ABC])_2/g,"$1''")
  old.source=rename(old.source)
  for(const field of ['moves','labels'])old[field]=old[field].map(([n,p])=>[rename(n),p])
 }
 return old
}
function localLessonDraft(s){
 const oldLesson=previousLesson(s)
 // Coordinates computed by sin/cos can differ in their final bits across engines.
 if(oldLesson&&drawingKey({...oldLesson,moves:s.moves})===drawingKey(s)&&
    oldLesson.moves.length===s.moves.length&&oldLesson.moves.every(([name,p],i)=>
     name===s.moves[i][0]&&len(sub(p,s.moves[i][1]))<1e-10))return sample(s.index)
 if(s.customName||s.construction_mode!=='problem'||s.angleValues?.length||s.variableValues?.length)return s
 if(s.index===lessonId('21G5')){
  // An old local copy can still use X, Y, P, Q. Keep edited drawings intact.
  const oldSource="cyclic A B C D\norder A B C D\nO = circumcenter A B C\nl = internal_bisector A B C\nm = internal_bisector A D C\nX = meet l AC\nY = meet m AC\nu = perp Y AC  # @aux\nv = perp X AC  # @aux\ns = perp_bisector B Y  # @aux\nt = perp_bisector D X  # @aux\nP = meet u s\nQ = meet v t\nassume im((Y-B)*conj(X-D)) = 0\nprove im((P-O)*conj(Q-O)) = 0"
  const current=sample(s.index)
  const fields=['angles','moves','labels','styles','invisible','x','y','zoom','aux']
  if(s.source===oldSource&&fields.every(k=>JSON.stringify(s[k])===JSON.stringify(current[k])))
   return {...s,source:current.source}
  return s
 }
 if(s.index===lessonId('19G5reverse')||s.index===lessonId(referenceKey)){
  const reference=s.index===lessonId(referenceKey)
  const source=reference?"triangle C E Z\npoint P\npoint U\npoint V\nO = circumcenter C E Z  # @aux\nI = point 1  # @aux\nJ = rotate I O 90  # @aux\nlet u = J*re(U)\nlet v = J*re(V)\nlet A = (P+E)/2+u*(E-P)\nlet B = (P+C)/2+v*(C-P)\nlet s = im(conj(C-B)*(O-B)+conj(O-A)*(E-A)-conj(B-A)*(O-A)-conj(B-A)*(P-A))\nlet k = C*(1/2-u)*(1/2+v)-E*(1/2+u)*(1/2-v)\nprove s = -J*(C*E*conj(P)-C-E+P)*k/(C*E)":
   "unit C E\nD = point 0\npoint P\nl = bisector_perp P E  # @aux\nm = bisector_perp P C  # @aux\nA on l\nB on m\nlet s = area_signed(BCD)+area_signed(ADE)-area_signed(ABD)-area_signed(ABP)\nlet k = C*A*conj(B)-E*B*conj(A)\nassume s = 0\nprove area_signed(CEP)*k = 0"
  if(s.source!==source)return s
  const old=reference?
   {angles:initial,moves:[],labels:[],styles:[],invisible:[],x:-13,y:80,zoom:1.386,aux:true}:
   sample(lessonId('19G5forward'))
  const fields=['angles','moves','labels','styles','invisible','x','y','zoom','aux']
  return fields.every(k=>JSON.stringify(s[k])===JSON.stringify(old[k]))?sample(s.index):s
 }
 if(s.index!==lessonId('22G6'))return s
 const oldSource="triangle A B C\nH = foot A BC\nJ on AH\nk = line B J\nl = line C J\nU = reflect C k  # @aux\nV = reflect B l  # @aux\nP = meet BU CV\nE = meet k AC\nF = meet l AB\nQ = meet EF AH\nU_A = reflect C AB  # @aux\nV_A = reflect B AC  # @aux\nZ = meet BU_A CV_A  # @aux\nprove collinear P Q Z"
 if(s.source!==oldSource)return s
 const current=sample(s.index)
 const old={angles:current.angles,moves:[['J',[0,40]]],labels:[],styles:[],
  invisible:['U','V','U_A','V_A'],x:33,y:-55,zoom:1.16,aux:true}
 if(Object.keys(old).some(k=>JSON.stringify(s[k])!==JSON.stringify(old[k])))return s
 return current
}
function restore(s){
 validate(s)
 const source=typeof localizedExample==='function'?localizedExample(s.index,s.source):s.source
 const mode=s.construction_mode||'legacy'
 const changingSlot=index!==s.index
 if(changingSlot){$('calcExpressions').value='';$('calcForm').hidden=true;$('calcPlus').hidden=false}
 const line=Number.isInteger(s.goalLine)?s.goalLine:0
 const change=code.value!==source||constructionMode!==mode||changingSlot||selectedGoalLine!==line
 selectedGoalLine=line
 constructionMode=mode
 $('constructionMode').value=mode
 index=s.index;customName=s.customName||''
 importedDiagram=index===6&&Number.isInteger(s.diagramIndex)&&examples[s.diagramIndex]?s.diagramIndex:6
 code.value=source;angles=s.angles.slice();angleValues=new Map(s.angleValues||[]);variableValues=new Map(s.variableValues||[]);moves=new Map(s.moves);labels=new Map(s.labels)
 styles=new Map(s.styles);invisible=new Set(s.invisible)
 x=s.x;y=s.y;zoom=s.zoom;$('aux').checked=s.aux
 if(typeof Option!=='undefined'){
  buildPicker();syncStudy25()
  if(change)studyView()
  if(changingSlot){readingPosition=null;retry28=''}
 }
 $('filename').textContent=customName||examples[index][1]+'.cg'
 document.title=$('filename').textContent+' — Mr.ComplexBash'
 resetPicks();tool='select';pendingPoints=[];picks=[];selected=''
 if(change||!model){collapsed.clear();update()}
 else{draw();paint();pointRows()}
 activate('select');lastInput=0;scheduleSave()
}
function restoreHistory(s){
 // A second undo can leave the drawing before its pending autosave fires.
 if(index!==s.index)drafts.set(index,snapshot())
 restore(s)
}
function undo(){
 if(past.length<2)return
 future.push(past.pop());restoreHistory(past.at(-1))
}
function redo(){
 if(!future.length)return
 const s=future.pop();past.push(s);restoreHistory(s)
}
// Angles in degrees and a view in SVG units, used only on first open/reset.
// Moving a point or loading a snapshot never reapplies these settings.
const lessonViews={
 '19G1':{unit:{A:112,D:179.4,F:216.87,G:323.13,E:351},view:[.91,-12,22]},
 '19G2c':{angles:[98,198,342],hide:['H'],view:[1.45,0,106]},
 '19G3e':{angles:[117,209,331],moves:{A_1:[11,0],B_1:[47,-45],P:[0,-86]},hide:['D','E'],view:[1.28,-56,-15]},
 '19G4':{moves:{P:[-32,-19]},view:[1.18,0,-26]},
 '19G6b':{view:[1.36,0,0]},
 '19G7':{angles:[107,214,326],hide:['DE','EF','FD'],view:[.59,-41,70]},
 '21G1':{unit:{A:99,B:45},moves:{P:[284,-100]},view:[1.113,-84,227]},
 '21G2b':{angles:[102,233,300,368],view:[.386,-101,-62]},
 '21G4':{angles:[117,191,339,408],hide:['H'],view:[.922,-99,49]},
 '21G5':{angles:[115,180,345,397.9816298140989],hide:['s','t'],view:[1.36,0,0]},
 '21G7':{angles:[63,209,331],moves:{D:[0,-31]},hide:['U','V','m'],view:[.893,-129,181]},
 '23G1':{unit:{A:90,B:151,E:61},hide:['F'],view:[1.36,0,0]},
 '23G2b':{angles:[50,117,153],hide:['X','Y','Z','XY','YZ','ZX'],labels:{P:[2,-30],E:[18,-14]},view:[1.31,-16,0]},
 '23G3':{angles:[105,247,290,354],hide:['U','V'],view:[.914,-101,0]},
 '21G8c':{"unit": {"U": 60, "V": 310, "X": 30.307642789311448}, "hide": ["u", "v", "d", "O", "l", "m", "s", "t", "Omega_A"], "view": [1.14, -90, 0], "labels": {"X": [-16, -12], "Y": [-16, 12], "B": [14, -15], "C": [14, 15], "D": [-15, 16], "I_A": [-7, 23]}},
 '23G4':{angles:[125,213,327],view:[1.187,42,0],focus:['P','X','t']},
 '23G5':{angles:[79,217,323],view:[.997,8,-83],focus:['P','O']},
 '23G6':{angles:[66,218,322],hide:['S'],labels:{I:[20,-8],Q:[18,14],X:[22,-2]},view:[.836,13,137]},
 '23G7':{angles:[102,194,346],view:[1.172,52,183]}
}
// IDs are persisted in drafts. Keep each source and its drawing together.
const isl34=[
 {id:50,key:"18G1",progress:"",
  source:`unit A B C
order A B C
D on AB
k = internal_bisector B A C  # @aux
E = reflect D k
O = circumcenter A B C  # @aux
M = midpoint_arc A B C  # @aux
N = midpoint_arc A C B  # @aux
P = midpoint B D  # @aux
Q = midpoint C E  # @aux
l = parallel P OM
m = parallel Q ON
F = intersection l (ABC) forward
G = intersection m (ABC) forward
prove parallel DE FG`,
  ja:"角の二等分線に関して D を折り返して E を得る。BD、CE の垂直二等分線と小弧との交点 F、G を求め、DE ∥ FG を確かめる。",
  en:"Reflect D across the angle bisector to obtain E. Intersect the perpendicular bisectors of BD and CE with the minor arcs to find F and G, then check DE ∥ FG.",
  figure:{"paths": "ABCA BFD CGE DE FG FP GQ OM ON", "unit": true, "dashes": ["FP", "GQ", "OM", "ON"], "focus": ["DE", "FG"]},
  view:{"view": [1.34, 0, 0], "unit": {"A": 85, "B": 219, "C": 321}, "moves": {"D": [-38.8672, -105.8413]}, "hide": ["k", "l", "m"], "labels": {"O": [0, 22]}}},
 {id:51,key:"18G2",progress:"",
  source:`A = point i
var_real b
B = point -b
C = point b
M = midpoint B C
l = parallel A BC
P on l
X on PB
Y on PC
draw (APX)
assume im((P-X)*(P-Y)*conj((M-X)*(M-Y))) = 0
prove real((X-A)*(Y-P)*conj((X-P)*(Y-A)))`,
  ja:"等角の条件を虚部が 0 という式で与え、四点の複比が実数になることを確かめる。二つの角の向きが逆になる理由を図形から補う。",
  en:"Use the angle condition to obtain a real cross ratio. The geometry explains why the two directed angles have opposite signs.",
  figure:{"paths": "ABCA XPY XMY", "dashes": ["XMY"]},
  view:{"view": [1.44, 46, 26], "variables": {"b": [0.6, 0]}, "moves": {"P": [-64.5, -215], "X": [-167.70000000000002, 129.00000000000003], "Y": [160.4303867403315, 34.922651933701694]}}},
 {id:52,key:"18G4",progress:"",
  source:`unit A B C
point T
A_1 = reflect T BC
B_1 = reflect T CA
C_1 = reflect T AB
Omega = circle A_1 B_1 C_1
A_2 = second A_1T Omega A_1
B_2 = second B_1T Omega B_1
C_2 = second C_1T Omega C_1
U = second AA_2 Omega A_2 # @aux
prove on_line U BB_2
prove on_line U CC_2`,
  ja:"直線 AA₂ と円 Ω のもう一つの交点を U とし、直線 BB₂ と CC₂ がともに U を通ることを確かめる。",
  en:"Let U be the second intersection of AA₂ with Ω. Check that BB₂ and CC₂ both pass through U.",
  figure:{"paths": "A_1-A_2 B_1-B_2 C_1-C_2 A_2-A A-U B-B_2 B_2-U C-C_2 C_2-U", "dashes": ["A_1-A_2", "B_1-B_2", "C_1-C_2"], "focus": ["A_2-A", "A-U", "B-B_2", "B_2-U", "C-C_2", "C_2-U"]},
  view:{"view": [1.36, 2, 128], "angles": [101, 192, 348], "moves": {"T": [-60, -17]}, "labels": {"T": [-25, 0]}, "focus": ["U"]}},
 {id:53,key:"18G5",progress:"",
  source:`unit A B C
order A B C
I = inc A B C
D on AI
E on BI
F = meet DE CI
x = bisector_perp A D
y = bisector_perp B E
z = bisector_perp C F
U = meet y z
V = meet z x
W = meet x y
prove tangent (UVW) (ABC)`,
  ja:"三本の垂直二等分線の交点を求め、二つの三角形の外接円が接することを確かめる。",
  en:"Intersect the perpendicular bisectors in pairs and check that the two circumcircles are tangent.",
  figure:{"paths": "AI BE CF EF", "unit": true, "dashes": ["AI", "BE", "CF"], "focus": ["EF"]},
  view:{"view": [1.34, 0, 0], "angles": [59, 222, 318], "moves": {"D": [72.32, -45.84], "E": [170.64, -11.98]}, "labels": {"W": [27, 23], "V": [30, -15], "U": [-22, 14], "D": [-20, 22]}}},
 {id:55,key:"18G7",progress:"",
  source:`unit A B C P
O = circumcenter A B C
O_A = circumcenter A O P
O_B = circumcenter B O P
O_C = circumcenter C O P
l_A = perp O_A BC
l_B = perp O_B CA
l_C = perp O_C AB
U = meet l_B l_C
V = meet l_C l_A
W = meet l_A l_B
prove tangent OP (UVW)`,
  ja:"直線 $OP$ が三角形 $UVW$ の外接円に接することを示す。",
  en:"We show that $OP$ is tangent to the circumcircle of $UVW$.",
  figure:{"paths": "ABCA OP", "unit": true, "focus": ["OP"]},
  view:{"view": [1.23, -24, -17], "unit": {"A": 82, "B": 214, "C": 326, "P": 342}, "labels": {"O_C": [-31, 13], "V": [-25, 6], "W": [15, 20]}, "focus": ["P"]}},
 {id:56,key:"20G1",progress:"",
  source:`A = point -1
B = point 1
M = midpoint A B
m = bisector_perp A B
C on m
D on AB
P = foot D BC
Q = foot D CA
l = bisector_perp P Q
E = meet l CQ
F = second PE (CPQ) P
draw (ABC)
prove equal_length M P M Q
prove equal_length M C M F`,
  ja:"底辺 $AB$ の中点を原点 $M$ とし、複素座標を使って $MP=MQ$ と $MC=MF$ を示す。",
  en:"Take the midpoint $M$ of $AB$ as the origin and use complex coordinates to show that $MP=MQ$ and $MC=MF$.",
  figure:{"paths": "ABCA DP DQ PQ PF CF", "circles": ["(ABC)", "(CPQ)"], "dashes": ["PQ","CF"], "focus": ["PF"]},
  view:{"moves": {"C": [0, -215], "D": [-116.1, 0]}, "view": [1.34, 0, 10]}},
 {id:57,key:"20G2",progress:"",
  source:`var_unit x y
A = point 0
B = point im(x^2*y^2)
P = point im(x^2)*y^2
U = point x*y^2
V = point P+y^2/x^3
D = meet AU PV
W = point B-1/(y*x^2)
Z = point P-y^3/x^2
C = meet BW PZ
L = point y^2/x
R = point y/x^2
l = perp D AL
m = perp C AR
Q = meet l m
prove equal_length A Q B Q`,
  ja:"角の比から二本の二等分線の方向を求め、その交点 $Q$ が $A,B$ から等距離にあることを示す。",
  en:"Use the angle ratios to find the directions of the two bisectors. Their intersection $Q$ is equidistant from $A$ and $B$.",
  figure:{"paths": "ABCDA AP BP CP DP"},
  view:{"angleValues": {"x": 21, "y": 29}, "view": [2.7, -286, 258], "hide": ["U", "V", "W", "Z", "L", "R"]}},
 {id:58,key:"20G3",progress:"",
  source:`unit B C D
A' on (BCD)
A = reflect A' BD
E = reflect A BC
F = reflect A CD
K = meet AE BD
L = meet AF BD
prove tangent (BEK) (DFL)`,
  ja:"角が等しいことを利用して、$A$ と対称な点が円上にあることを示す。二つの外接円が異なることを確かめ、中心間の距離と半径を比較する。",
  en:"Reflecting A puts it on a known circle. The code checks the tangency equation. A separate argument rules out coincidence of the two circles.",
  figure:{"paths": "BA AD AE AF KL", "dashes": ["KL"]},
  view:{"angles": [197, 103, 343], "unit": {"A'": 74}, "view": [0.5, 46, 86], "hide": ["A'", "DB"]}},
 {id:59,key:"20G5",progress:"indirect",
  source:`cyclic A B C D
order A B C D
U = midpoint_arc A C B  # @aux
V = midpoint_arc B D C  # @aux
let p = im((A-C)/U)
let q = im((B-D)/V)
let t = q/(p+q)
K = point B+t*(A-B)
L = point B+t*(C-B)
M = point D+t*(C-D)
N = point D+t*(A-D)
J_1 = inc A D B  # @aux
J_2 = inc B A C  # @aux
J_3 = inc C B D  # @aux
J_4 = inc D C A  # @aux
I_1 = point A+(1-t)*(J_1-A)
I_2 = point B+t*(J_2-B)
I_3 = point C+(1-t)*(J_3-C)
I_4 = point D+t*(J_4-D)
let s_1 = area_signed(I_1KN)
let s_2 = area_signed(I_2LK)
let s_3 = area_signed(I_3ML)
let s_4 = area_signed(I_4NM)
X = point (s_3*I_1+s_1*I_3)/(s_1+s_3)  # @aux
Y = point (s_4*I_2+s_2*I_4)/(s_2+s_4)  # @aux
prove equal X Y`,
  ja:"相似な三角形の内心から四円の中心を求め、二組の共通内接線の交点が一致することを確かめる。",
  en:"Use similar triangles to find the four incenters, then check that both pairs of common internal tangents meet at the same point.",
  figure:{"paths": "ABCDA KLMNK I_1-I_3 I_2-I_4", "dashes": ["I_1-I_3", "I_2-I_4"], "incircles": [["I_1", "A", "B"], ["I_2", "B", "C"], ["I_3", "C", "D"], ["I_4", "D", "A"]]},
  view:{"angles": [50, 130, 206, 316], "hide": ["Y", "J_1", "J_2", "J_3", "J_4", "U", "V"], "view": [1.65, 32, 12], "focus": ["X"]}},
 {id:60,key:"20G6",progress:"",
  source:`unit A B C
order A B C
I = inc A B C
I_A = excenter A B C
D = foot I BC
E = meet AD BI_A
F = meet AD CI_A
prove tangent (AID) (I_A E F)`,
  ja:"内心 $I$ から $BC$ に下ろした垂線の足を $D$ とする。傍心 $I_A$ と交点 $E,F$ を作図し、三角形 $AID$ と $I_AEF$ の外接円が接することを確かめる。",
  en:"Let $D$ be the foot of the perpendicular from the incenter $I$ to $BC$. Construct the excenter $I_A$ and the intersections $E,F$, then check that the circumcircles of $AID$ and $I_AEF$ are tangent.",
  figure:{"paths": "AF B-I_A C-F A-I_A ID", "dashes": ["A-I_A"]},
  view:{"angles": [138, 207, 333], "view": [0.65, 167, -123]}},
 {id:61,key:"20G7",progress:"",
  source:`unit A B C
P on (ABC)
U = midpoint B C
V = midpoint C A
W = midpoint A B
D = reflect P VW
E = reflect P WU
F = reflect P UV
w_A = circle A D P
w_B = circle B E P
w_C = circle C F P
l = bisector_perp A D
m = bisector_perp B E
n = bisector_perp C F
X = meet m n
Y = meet n l
Z = meet l m
O_A = center w_A
O_B = center w_B
T = reflect P O_AO_B # @aux
prove on_circle T (XYZ)
prove on_circle T w_C`,
  ja:"共通点 P を二円の中心を結ぶ直線に関して映す。得られた点 T が残りの二円にも載ることを、二つの目標で確かめる。",
  en:"Reflect P across the line of centers of two circles. Two proof goals check that the reflected point T also belongs to each remaining circle.",
  figure:{"paths": "UVWU", "unit": true, "dashes": ["UVWU"]},
  view:{"angles": [101, 226, 314], "unit": {"P": 300}, "view": [1.15, -44, -10], "hide": ["O_A", "O_B"], "focus": ["T"]}},
 {id:62,key:"20G8",progress:"",
  source:`unit A B C
order A B C
I = inc A B C
U = point I+1
l = bisector_perp B I
m = bisector_perp C I
O_B = meet IU l
O_C = meet IU m
w_B = circle_center O_B I
w_C = circle_center O_C I
P = second w_B (ABC) B
M = second AB w_B B
Q = second w_C (ABC) C
N = second AC w_C C
X = meet PM QN
b = tangent w_B B
c = tangent w_C C
Y = meet b c
prove collinear A X Y`,
  ja:"接する二円の中心を結ぶ直線を水平に取る。弧と辺の交点を使って X と Y を作り、A、X、Y の共線を確かめる。",
  en:"Rotate the configuration so the centers of the touching circles lie on a horizontal line. The code constructs X and Y and verifies collinearity with A.",
  figure:{"paths": "PX QX", "unit": true},
  view:{"angles": [107, 222, 303], "view": [1.35, 0, -4], "hide": ["l", "m", "U", "O_B", "O_C"]}},
 {id:63,key:"22G1",progress:"",
  source:`T = point 0
B = point 1
point C
var_unit r u
D = point r
E = point r*C
U = point B+u  # @aux
V = point E+E/u  # @aux
A = meet BU EV
P = meet CD AB
Q = meet CT AB
R = meet CD AE
S = meet DT AE
prove cyclic P S Q R`,
  ja:"合同と等角を回転で表して A を復元し、P,S,Q,R の共円を調べる。三点が一直線上にないことは原題の順序から従う。",
  en:"Two rotations encode the congruence and angle conditions. The code checks concyclicity, and the given order rules out collinearity.",
  figure:{"paths": "ABCDEA PQ RS PR CQ DS BT TE", "dashes": ["BT", "TE"]},
  view:{"hide": ["U", "V"], "moves": {"C": [128, -164]}, "angleValues": {"r": 99, "u": 213}, "view": [0.792, 7, 21]}},
 {id:64,key:"22G2",progress:"",
  source:`unit A B C
F = foot A BC
P on AF
l = parallel P AC
m = parallel P AB
D = meet l BC
E = meet m BC
w_D = circle_center D A
w_E = circle_center E A
X = second (ABD) w_D A
Y = second (ACE) w_E A
prove cyclic B C X Y`,
  ja:"中心 D,E の円との第二交点として X,Y を作り、B,C,X,Y の共円を調べる。点が重なる場合も円を選べることを補う。",
  en:"Two radius conditions select the second intersections X and Y. Python checks the circle identity. The notes cover coincidences.",
  figure:{"paths": "AF DX EY", "circles": ["(ABD)", "(ACE)"]},
  view:{"hide": ["w_D", "w_E"], "angles": [106, 201, 339], "moves": {"P": [0, -76]}, "view": [1.224, 0, 73]}},
 {id:65,key:"22G3",progress:"",
  source:`cyclic A B C D
order A B C D
l = perp A AC  # @aux
m = bisector_perp A D  # @aux
U = meet l m  # @aux
w = circle_center U A
Q = second AB w A
r = perp B BD  # @aux
s = bisector_perp B C  # @aux
V = meet r s  # @aux
v = circle_center V B
P = second AB v B
M = midpoint B C
N = midpoint A D
x = tangent (ANQ) A
y = tangent (BMP) B
prove concurrent CD x y`,
  ja:"接線の条件から P と Q を作る。三直線が一点で交わることを示すには、交点を求める二直線が平行でないことも確かめる必要がある。",
  en:"Construct P and Q from the tangency conditions. The cyclic order rules out parallel lines, so the concurrency test gives a common point.",
  figure:{"paths": "QP AC BD", "unit": true, "circles": ["(ANQ)", "(BMP)"]},
  view:{"hide": ["U", "V", "w", "v", "r", "s", "l", "m"], "angles": [249, 291, 367, 513], "view": [1.032, 4, -38]}},
 {id:66,key:"22G4",progress:"",
  source:`unit A B C
O = circumcenter A B C
U = reflect_point B O  # @aux
l = parallel U BC  # @aux
W = meet AO l
D = foot W BC
X = meet DW AC
Y = meet DW AB
Z = second (AXY) (ABC) A
prove tangent DZ (AXY)`,
  ja:"直線 BC を O に関して対称移動し、直線 AO との交点 W を求める。直線 DZ が円 AXY に Z で接することを示す。",
  en:"Rotate line BC through 180° about O and intersect its image with AO to find W. We show that DZ is tangent to the circumcircle of AXY at Z.",
  figure:{"paths": "AO OD DY AY", "unit": true, "dashes": ["OD"]},
  view:{"hide": ["U", "l"], "angles": [113, 199, 341], "view": [1.102, 0, 61]}},
 {id:67,key:"22G5",progress:"",
  source:`unit A B C
X_1 on BC
V = point X_1+i  # @aux
l_1 = line X_1 V
Z_2 on AB
l_2 = parallel Z_2 l_1
Y_1 = meet l_1 CA
Z_1 = meet l_1 AB
X_2 = meet l_2 BC
Y_2 = meet l_2 CA
x_1 = perp X_1 BC
y_1 = perp Y_1 CA
z_1 = perp Z_1 AB
x_2 = perp X_2 BC
y_2 = perp Y_2 CA
z_2 = perp Z_2 AB
U_1 = meet y_1 z_1
V_1 = meet z_1 x_1
W_1 = meet x_1 y_1
U_2 = meet y_2 z_2
V_2 = meet z_2 x_2
W_2 = meet x_2 y_2
prove tangent (U_1 V_1 W_1) (U_2 V_2 W_2)`,
  ja:"二組の垂線からできる三角形の外接円について、接触に必要な等式を確かめる。二つの中心が異なることは平行線を動かして示す。",
  en:"Python verifies the circle tangency equation. Moving the transversal rules out coincident centres.",
  figure:{"paths": "C-X_2 C-Y_1 U_1-V_1-W_1-U_1 U_2-V_2-W_2-U_2", "focus": ["U_1-V_1-W_1-U_1", "U_2-V_2-W_2-U_2"], "dashes": ["C-X_2", "C-Y_1"]},
  view:{"hide": ["V"], "angles": [222, 339, 439], "moves": {"X_1": [65, -168], "Z_2": [-30, 120]}, "view": [1.163, 34, 113], "labels": {"X_2": [27, -6], "X_1": [22, 14], "U_2": [-25, -11]}}},
 {id:68,key:"22G6",progress:"",
  source:`unit A B C
H = foot A BC
J_1 on AH
k_1 = line B J_1
l_1 = line C J_1
U_1 = reflect C k_1  # @aux
V_1 = reflect B l_1  # @aux
P_1 = meet BU_1 CV_1
E_1 = meet k_1 AC
F_1 = meet l_1 AB
Q_1 = meet E_1F_1 AH
J_2 on AH
k_2 = line B J_2
l_2 = line C J_2
U_2 = reflect C k_2  # @aux
V_2 = reflect B l_2  # @aux
P_2 = meet BU_2 CV_2
E_2 = meet k_2 AC
F_2 = meet l_2 AB
Q_2 = meet E_2F_2 AH
J on AH
k = line B J
l = line C J
U = reflect C k  # @aux
V = reflect B l  # @aux
P = meet BU CV
E = meet k AC
F = meet l AB
Q = meet EF AH
Z = meet P_1Q_1 P_2Q_2  # @aux
prove concurrent P_1Q_1 P_2Q_2 PQ`,
  ja:"二本の破線 P₁Q₁、P₂Q₂ の交点を Z とする。J を動かしても直線 PQ が Z を通ることを確かめる。",
  en:"Let Z be the intersection of the dashed lines P₁Q₁ and P₂Q₂. Check that PQ passes through Z as J varies.",
  figure:{"paths":"AH BP PC EF P_1-Z P_2-Z PZ","dashes":["P_1-Z","P_2-Z"],"focus":["PZ"],"lineLabels":{"k":["J","E","k"],"l":["J","C","ℓ"]}},
  view:{"hide":["U","V","U_1","V_1","U_2","V_2","J_1","J_2","E_1","E_2","F_1","F_2","k_1","k_2","l_1","l_2"],"angles":[117,217,323],"moves":{"J":[0,40],"J_1":[0,95],"J_2":[0,63]},"labels":{"Q_2":[-18,-9],"Q":[20,-5]},"view":[1.16,33,-55]}},
 {id:69,key:"22G7",progress:"",
  source:`unit A B C
K = point 0
H = orthocenter A B C
A' = point 1
B' on (ABC)
C' = point H-A'-B'
U = meet BB' CC'
V = meet CC' AA'
W = meet AA' BB'
L = circumcenter U V W
Omega = circle U V W
assume abs2(C') = 1
prove real(L*conj(H))`,
  ja:"垂心 H が共通なので、A' と B' を決めれば C' の位置も決まる。C' が単位円上にあることを仮定し、三点 K、L、H が一直線上にあることを示す。",
  en:"The common orthocenter H determines C' once A' and B' are fixed. Assuming that C' lies on the unit circle, check that K, L and H are collinear.",
  figure:{"paths": "AB BC CA A'-B' B'-C' C'-A' A-A' B-B' C-C' UVWU KH", "unit": true, "focus": ["KH"]},
  view:{"view": [1.2, 0, -9], "unit": {"A": 163.77827136206935, "B": 20.676084754973658, "C": 300.45808025622875, "B'": 277.4657260294306}, "labels": {"B'": [-37, -24], "K": [11, 27], "L": [12, -18], "W": [-36, 19], "U": [-37, 23], "H": [-19, 21], "V": [-43, 13]}}},
 {id:70,key:"22G8",progress:"",
  source:`unit A A' B C C' B'
order A A' B C C' B'
I = inc A B C
I' = inc A' B' C'
X = meet AB A'B'
Y = meet BC B'C'
M = midpoint_arc A C B'
N = midpoint_arc A' C' B'
U = midpoint_arc A B A'
V = midpoint_arc A' B' A
P = point X+U+V  # @aux
J = meet XP BI
T = foot J XB  # @aux
w = circle_center J T
assume im((I-I')/(M+N)) = 0
prove real((J-B')/(I'-B'))`,
  ja:"四角形の頂点 X と B における内角の二等分線の交点を J とし、B′ における内角の二等分線も J を通ることを示す。",
  en:"Intersect the internal angle bisectors at X and B to obtain J, then show that the internal angle bisector at B′ also passes through J.",
  figure:{"paths": "ABCA A'-B'-C'-A' X-B-Y-B'-X XJ BJ B'-J", "dashes": ["XJ","BJ","B'-J"], "unit": true, "focus": ["X-B-Y-B'-X"]},
  view:{"hide": ["P","T"], "labels": {"A": [32,-13], "C'": [-32,-27], "U": [-28,20], "C": [-24,-19], "V": [24,-15]}, "view": [1.17, 0, 7], "unit": {"A": 258.40119144174154, "A'": 348.9363349433906, "B": 49.68695784997629, "C": 101.59880855825846, "C'": 146.0066301242932, "B'": 197.75887709211094}}},
]
// Slot 54 belongs to old 2018 G6 drafts. Never reuse its persisted index.
const retiredG6=54
examples[retiredG6]=['ISL 2018 G6','isl-2018-g6','']
for(const {id,key,source,progress,ja,en,figure,view} of isl34){
 const year=2000+Number(key.slice(0,2)),problem=key.slice(2)
 examples[id]=['ISL '+year+' '+problem,'isl-'+year+'-'+problem.toLowerCase(),source]
 islExamples.set(id,{key,year,progress,ja,en})
 lessonFigures[key]=figure
 lessonViews[key]=view
}
examples[pascalExample]=['入門 - パスカルの定理','pascal',`unit A B C D E F
G = meet AE BF
H = meet BD CE
I = meet CF AD
prove collinear G H I`]
examples[pointsExample]=['基礎 - 変数・複素共役','points-and-triangles',`# A と D は実軸上の固定点
# i
A = point 1
D = point -1
w = circle_diameter A D

# B を円周上で動かすと，C は実軸の反対側へ
#var_unit を var に変えると複素数全体で動く
var_unit u
B = point u
C = point conj(u)

# P は実軸上を自由に動く
var_real t
P = point t

draw segment A B
draw segment A C
draw segment B C
draw segment P B
draw segment P C
draw segment A D
draw segment B D

#prove する命題を右上で選択
prove equal_length A B A C
prove equal_length P B P C
prove perpendicular AB BD`]
examples[miquelExample]=['応用 - Miquel点','miquel',`unit A B C
point D
E = meet AB CD
F = meet AD BC
M = second (ADE) (ABF) A

let u = (D-M)/(A-M)
let v = (C-M)/(B-M)

X = foot M AB
Y = foot M BC
Z = foot M CD
W = foot M DA

# ミケルの定理
prove cyclic B C E M
prove cyclic C D F M

# 回転相似
# arg(u) は u の偏角。MA から MD への回転角を表す
# mod 360 は 360° の整数倍の差を許す
prove arg(u) = arg(v) mod 360
# abs2(u) は u の絶対値の二乗
prove abs2(u) = abs2(v)
prove u = v

# ミケル点の座標
# calculate で M の複素座標を求める
calculate M
# 次の prove で分母を払った等式を確かめる
prove M*(A+C-B-D) = A*C-B*D

# シムソン線
prove collinear X Y Z`]
function applyLessonView(s,v){
 if(v.angles)v.angles.forEach((t,i)=>s.angles[i]=t*Math.PI/180)
 s.moves=Object.entries(v.moves||{})
 s.labels=Object.entries(v.labels||{})
 // var and var_real use complex values, var_unit and angle use degrees.
 s.variableValues=Object.entries(v.variables||{})
 s.angleValues=Object.entries(v.angleValues||{})
 for(const [name,t] of Object.entries(v.unit||{})){
  const a=t*Math.PI/180
  s.moves.push([name,[unitRadius*Math.cos(a),-unitRadius*Math.sin(a)]])
 }
 s.invisible=(v.hide||[]).slice()
 s.styles=(v.focus||[]).map(n=>[n,{color:'#086cc6',width:2}])
 ;[s.zoom,s.x,s.y]=v.view
}
function sample(i){
 const s={format:16,construction_mode:defaultConstructionMode,index:i,source:examples[i][2],angles:initial.slice(),moves:[],labels:[],styles:[],invisible:[],x:0,y:0,zoom:1.26,aux:true}
 const view=lessonViews[islExamples.get(i)?.key]
 if(view)applyLessonView(s,view)
 else if(g5Directions.includes(islExamples.get(i)?.key)||islExamples.get(i)?.key===referenceKey){
  // Start both directions with the same convex pentagon and P on CE.
  const key=islExamples.get(i).key
  s.moves=[['C',[172,129]],['E',[-172,129]],['P',[21.5,key===referenceKey?89:129]]]
  if(key==='19G5forward'){
   s.moves.push(['A',[-75.25,241.5]],['B',[96.75,227]])
   s.invisible=['l','m']
  }else{
   // Arguments of (P-A)/(E-A) and (P-B)/(C-B) in the forward drawing.
   s.angleValues=[['u',-81.39106207898404],['v',75.03822764095266]]
  }
  s.styles=[['CE',{pattern:'6 4',color:'#086cc6'}]]
  s.zoom=1.67;s.y=-198
  s.labels=[['P',[0,-20]],['D',[0,-20]],['A',[-8,19]],['B',[10,19]]]
 }else if(islExamples.get(i)?.key==='23G8c'){
  s.variableValues=[['a',[.62,0]],['b',[.06,0]]]
  s.invisible=['O','O_A','O_B','O_C','P'];s.zoom=.61;s.x=85;s.y=26
  s.labels=[["B_2",[5,-32]],["C_1",[24,-17]],["A_1",[-26,0]],["C_2",[6,32]],["B_1",[27,17]],["A_2",[16,22]]]
 }
 else if(i===miquelExample){
  s.angles=[-49.55,-168.29,108.41,0].map(t=>t*Math.PI/180)
  s.moves=[['D',[207,-214]]]
  s.zoom=.38;s.x=34;s.y=109;s.invisible=['CA','(ABC)']
  s.labels=[['B',[-10,16]],['C',[14,13]],['Z',[-7,17]],['A',[14,10]],['M',[-10,-15]]]
 }
 else if(i===pointsExample){
  s.angleValues=[['u',112]];s.variableValues=[['t',[.29,0]]]
  s.labels=[['A',[14,0]],['D',[-14,0]],['B',[-9,-15]],['C',[-9,16]],['P',[4,16]]]
  s.styles=['segment P B','segment P C'].map(n=>[n,{color:'#086cc6',width:2}])
  s.styles.push(['segment A D',{pattern:'6 4',color:'#64768b'}])
  s.zoom=1.08
 }
 else if(i===22){s.moves=[['P',[96,-60]]];s.zoom=1.1}
 else if(i===23){s.zoom=.70;s.y=-54;s.x=20}
 else if(i===24){s.labels=[['N',[-21,-4]],['O',[10,-11]],['H',[-19,16]],['V',[-18,-6]],['X',[-18,15]],['U',[10,18]]];s.zoom=1.1;s.moves=[['P',[-209,-52]]]}
 else if(i===15){
  s.zoom=.72;s.y=-164;s.labels=[['W',[-18,-14]],['Z',[18,-14]]];s.angles=[2.36,3.93,5.5,6.4]
 }else if(i===14){
  s.angles=[1.8,3.34,4.72,5.95]
 }else if(i===11||i===12){
  s.zoom=1.14;s.moves=[['P',[86,-63]]]
  s.labels=[['P',[18,-9]],['O',[-15,-16]],['E',[-16,12]],['X',[20,6]],['Y',[-19,7]],['Z',[-12,-18]]]
  if(i===11)s.labels=[['O',[-18,-10]],['P',[18,0]],['X',[-22,-8]],['Y',[0,21]],['Z',[22,-8]]]
 }else if(i===10){
  s.zoom=.81;s.x=81;s.y=-3
  s.labels=[['A',[-15,-19]],['I',[20,-6]],['J',[19,7]],['D',[18,17]],['K',[4,-18]],['L',[4,-18]]]
 }else if(i===9){
  s.zoom=1.11;s.x=12;s.y=-18
  s.labels=[['A',[-15,-19]],['I',[20,-6]],['J',[19,7]],['D',[18,17]]]
 }else if(i===7||i===8){
  s.angles=[1.87,3.45,5.8,6.4];s.zoom=.61;s.x=90;s.y=20
  s.labels=[['M',[-16,-16]],['N',[16,16]]]
 }else if(!i){
  s.moves=[['P',[-30,213]]]
  s.labels=[['P',[-8,21]],['Z',[0,19]],['Y',[3,-23]],['X',[-18,-16]],['A',[-9,-20]],['C',[17,16]],['B',[-12,21]]]
  s.styles=['X','Y','Z'].map(n=>['segment P '+n,{pattern:'6 4',color:'#64768b'}])
 }else if(i===1)s.angles=[1.21,2.81,4.2,5.92]
 else if(i===4){s.zoom=.51;s.y=-46;s.x=6;s.labels=[["M",[-10,-13]],["U",[9,19]]]}
 else if(i===5){s.moves=[['W',[0,120]]];s.zoom=1.35;s.labels=[["X",[-14,-16]],["Y",[11,16]]]}
 // Preserve the positions selected for the original three-vertex diagrams.
 const vertices=s.source.match(/^unit (\w+) (\w+) (\w+)(?: P)?\s*$/m)
 if(vertices){
  const order=s.source.match(/^order (\w+) (\w+) (\w+)\s*$/m)
  const names=(order||vertices).slice(1)
  names.forEach((name,j)=>{
   if(s.moves.some(([n])=>n===name))return
   const t=s.angles[j]
   s.moves.push([name,[unitRadius*Math.cos(t),-unitRadius*Math.sin(t)]])
  })
 }
 return s
}
function replaceWorkspace(fileName){
 const current=index===6?snapshot():drafts.get(6)
 if(!current?.source.trim())return true
 const name=current.customName||current.source.trim().split('\n')[0].slice(0,40)
 if(english){
  const target=(index===6?'the current drawing':'the saved draft')+' “'+name+'”'
  return confirm((fileName?'Replace '+target+' with the contents of “'+fileName+'”?':'Clear '+target+' and start a blank drawing?')+
   (index===6?' Cancel and press Ctrl+S to keep a copy.':' The example on screen will keep its edits. Cancel and resume the draft to save a copy.'))
 }
 const target=(index===6?'現在の作図':'自動保存された下書き')+'「'+name+'」'
 return confirm((fileName?target+'をファイル「'+fileName+'」の内容に置き換えますか？':target+'を消して、白紙から作図を始めますか？')+
  (index===6?' 今の作図を残すには、キャンセルして Ctrl+S で保存してください。':' 表示中の例題の編集内容は残ります。下書きも残すには、キャンセルして「下書きに戻る」を選び、Ctrl+S で保存してください。'))
}
function updateModeHint(){
 const hints={
  problem:['行末に # @aux を付けた作図だけを検証します。ほかの作図は可能と仮定します。\n次の例では、直線 AB と CD がちょうど1点で交わるかを調べます。','Only check constructions marked # @aux. All others are assumed possible.\nThis example checks that lines AB and CD meet at exactly one point.'],
  legacy:['行末に # @problem を付けた作図は可能と仮定し、それ以外の作図をすべて検証します。','Assume that constructions marked # @problem are possible. Check every other construction, including unmarked ones.'],
  strict:['行末の印にかかわらず、問題文で与えられた作図も含めてすべて検証します。','Check all constructions, including those given in the problem. Ignore line markers.']
 }
 const hint=$('modeHint')
 hint.textContent=hints[constructionMode][isEnglish()?1:0]
 if(constructionMode==='problem')hint.append(el('code','X = meet AB CD  # @aux'))
}
$('constructionMode').onchange=e=>{
 constructionMode=e.target.value
 updateModeHint()
 changed()
}
function clearCalculationSheet(){
 $('calcExpressions').value='';$('calcRows').textContent=''
 $('calcForm').hidden=true;$('calcPlus').hidden=false
}
function newProject(){
 if(!replaceWorkspace())return
 switchSample(6,true)
 clearCalculationSheet()
}
function switchSample(i,reset=false){
 drafts.set(index,snapshot())
 restore(!reset&&drafts.has(i)?drafts.get(i):sample(i));checkpoint()
 if(typeof Option!=='undefined'){
  if(!reset&&islExamples.has(i)&&islExamples.get(i).key!==referenceKey)studyView('reading','problem')
  else studyView()
  if(reset&&i===0)guide25(true)
 }
}
$('example').onchange=e=>switchSample(Number(e.target.value))
function resetLessonDraft(){
 if(!islExamples.has(index))return
 const message=english?
  'Reset the code and diagram for this example and delete its edit history? This cannot be undone.':
  'この例題のコードと図を元に戻し、編集履歴を削除しますか？\nこの操作は取り消せません。'
 if(!confirm(message))return
 const page=studyPage
 restore(sample(index))
 clearCalculationSheet()
 // Undo and redo span multiple examples. Keep the other examples in order.
 for(const stack of [past,future]){
  for(let i=stack.length-1;i>=0;i--)if(stack[i].index===index)stack.splice(i,1)
 }
 const current=snapshot()
 past.push(current)
 drafts.set(index,current)
 saveLocal()
 if(page)studyView('reading',page)
}
function resetExample28(){
 const clear=index===6||index===retiredG6
 const message=clear?(english?'Clear code and diagram?':'コードと図を消去しますか？'):
  (english?'Restore the original code and diagram for this example?':'編集内容を破棄し、この例題のコードと図を元に戻しますか？')
 if(confirm(message))switchSample(index,true)
}
function download(blob,ext,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob)
 a.download=(name||$('filename').textContent.replace(/\.[^.]+$/,''))+'.'+ext
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
function save(){download(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}),'json')}
$('load').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 try{
  const text=await file.text(),i=6
  const s=/\.json$/i.test(file.name)?validate(JSON.parse(text)):{...sample(i),construction_mode:'legacy',source:text}
  if(!replaceWorkspace(file.name)){e.target.value='';return}
  if(s.index!==i&&Number.isInteger(s.index)&&examples[s.index])s.diagramIndex=s.index
  s.index=i;s.customName=file.name
  drafts.set(index,snapshot());restore(s);clearCalculationSheet();checkpoint()
 }catch{notice('ファイルを開けない。JSON または作図コードを確認')}
 e.target.value=''
}
function diagramImage(){
 const state={chosen,selected,picks,pendingPoints,crossing}
 let copy
 try{
  chosen=[];selected='';picks=[];pendingPoints=[];crossing=null
  draw(model)
  copy=svg.cloneNode(true)
 }finally{
  ;({chosen,selected,picks,pendingPoints,crossing}=state)
  draw(model)
 }
 copy.querySelectorAll('[data-construction-preview],[data-cross],.hit,[stroke="transparent"]').forEach(n=>n.remove())
 const w=Math.round((svg.clientWidth||700)*2),h=Math.round((svg.clientHeight||700)*2)
 copy.setAttribute('width',w);copy.setAttribute('height',h)
 const file=new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml'})
 return {file,w,h}
}
async function diagramPng({file,w,h}){
 const img=new Image(),url=URL.createObjectURL(file)
 try{
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url})
  const canvas=el('canvas');canvas.width=w;canvas.height=h
  const g=canvas.getContext('2d')
  g.fillStyle='white';g.fillRect(0,0,w,h);g.drawImage(img,0,0,w,h)
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(),'image/png'))
 }finally{URL.revokeObjectURL(url)}
}
async function exportImage(format){
 try{
  const image=diagramImage()
  download(format==='svg'?image.file:await diagramPng(image),format)
 }catch{notice(isEnglish()?'Image export failed.':'画像を書き出せませんでした。')}
}
async function copyDiagram(){
 const en=isEnglish()
 if(!navigator.clipboard?.write||typeof ClipboardItem==='undefined'){
  notice(en?'Image copying is unavailable. Use File → Export PNG.':'画像のコピーには対応していません。「ファイル」→「PNG 出力」をお試しください。')
  return
 }
 let png
 try{
  // Start the clipboard write within the click event, before rasterization finishes.
  png=diagramPng(diagramImage())
  await navigator.clipboard.write([new ClipboardItem({'image/png':png})])
  notice(en?'Diagram copied.':'図をコピーしました。')
 }catch{
  // A rejected clipboard request may leave the image promise unconsumed.
  png?.catch(()=>{})
  notice(en?'Could not copy the diagram. Use File → Export PNG.':'図をコピーできませんでした。「ファイル」→「PNG 出力」をお試しください。')
 }
}
function popup(id,items){$(id).onclick=()=>showMenu($(id),items)}
$('file').onclick=()=>showMenu($('file'),[
 ['新規作図',newProject,'','newDesk'],['開く…',()=>$('load').click(),'Ctrl+O'],
 ['作図と表示設定を保存',save,'Ctrl+S'],['コードのみ保存',()=>download(new Blob([code.value]),'cg')],
 [english?'Copy diagram as image':'図を画像としてコピー',copyDiagram,'PNG','copyDiagram'],
 ['SVG 出力',()=>exportImage('svg')],['PNG 出力',()=>exportImage('png')],
 [index===6||index===retiredG6?'全消去':'例題に戻す',resetExample28,'','reset'],
 ...conflictMenu(),
 [english?'Delete all history…':'全履歴を削除…',clearHistory,'','clearHistory']
])
popup('edit',[['元に戻す',undo,'Ctrl+Z'],['やり直す',redo,'Ctrl+Y'],['選択した図形を削除',()=>removeObject(selected),'Delete'],['入力補完',()=>complete(true),'Ctrl+Space']])
function focusDrawing28(){
 const {classList}=document.body
 const expand=!classList.contains('hideLeft')||!classList.contains('hideRight')
 for(const cls of ['hideLeft','hideRight'])classList.toggle(cls,expand)
}
function allCoordinates28(){
 document.body.classList.remove('hideRight')
 selectPane25('top')
 compute([])
}
$('view').onclick=()=>{
 const cls=document.body.classList,en=english
 const focused=cls.contains('hideRight')&&cls.contains('hideLeft')
 showMenu($('view'),[
  ['全体表示',()=>$('all').click()],['表示倍率を戻す',()=>$('fit').click()],
  ['非表示をすべて解除',()=>{invisible.clear();draw(model);syncPointEyes();checkpoint()}],
  [en?'Calculate all coordinates':'全点の座標を計算',allCoordinates28,'','calcAll'],
  ['コード欄の表示切替',()=>cls.toggle('hideLeft'),'','toggleLeft'],
  [en?'Toggle proof and coordinates':'証明・座標の表示切替',()=>cls.toggle('hideRight'),'','toggleRight'],
  [focused?(en?'Show all panels':'すべての欄を表示'):'図だけ表示',focusDrawing28,'','focusDiagram'],
  ['列幅を戻す',()=>{cls.remove('hideRight','hideLeft');layout([16,24,40])}]
 ])
}
$('help').onclick=helpMenu49
$('help').onkeydown=e=>{
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault();e.stopPropagation()
  helpMenu49()
  if(e.key==='ArrowUp')menu.lastElementChild.focus()
 }
}
$('dialog').querySelector('button').onclick=e=>{e.preventDefault();if($('dialog').close)$('dialog').close();else $('dialog').removeAttribute('open')}
// Search the familiar spellings without changing identifiers or saved code.
function commandTerms29(text,terms){
 const raw=text.toLowerCase(),compact=raw.replaceAll('_','')
 return terms.every(t=>raw.includes(t)||!!t.replaceAll('_','')&&compact.includes(t.replaceAll('_','')))
}
// Reuse the chooser so options stay in one place. Back restores the filter.
function goalDetail(title,destination){
 const list=$('refItems')
 const back=button(english?'‹ Back':'‹ 戻る',()=>restoreGoalList(destination))
 back.id='goalBack'
 $('refTitle').replaceChildren(back,document.createTextNode(title))
 $('refSearch').hidden=true
 const panel=el('div',null,'goalDetail')
 list.replaceChildren(panel)
 list.scrollTop=0
 return panel
}
function restoreGoalList(destination){
 const input=$('refSearch'),filter=input.value
 openReference(true,destination?.line)
 input.value=filter
 input.oninput()
}
// Preview the notation only. Every choice still goes through the ordinary prove line.
function showEquation(kind='equation',destination){
 const en=isEnglish(),single=kind!=='equation',imaginary=kind==='imaginary'
 const title=imaginary?(en?'Purely imaginary (including 0)':'純虚数（0 を含む）'):
  single?(en?'Real number':'実数'):(en?'Complex equality':'複素数の等式')
 const box=goalDetail(title,destination)
 const row=el('div',null,'eqSides'),actions=el('div',null,'eqActions')
 const preview=el('div'),left=el('input'),right=single?null:el('input')
 preview.id='eqPreview';preview.setAttribute('role','status')
 const fields=single?[left]:[left,right]
 const sample=names().find(n=>n.length<=3&&Array.isArray(model.objects.get(n)))||'A'
 let active=left
 function show(submit=false){
  preview.textContent=''
  preview.classList.remove('invalid')
  for(const input of fields)input.removeAttribute('aria-invalid')
  if(!submit&&fields.every(input=>!input.value)){
   preview.textContent=en?'Select part of the expression, then click Conjugate.':'式の一部を選んで「共役」を押すと、その部分だけを複素共役にできます。'
   return
  }
  const tex=[]
  for(const input of fields){
   const src=input.value.trim()
   if(!submit&&!src){tex.push('?');continue}
   try{
    check(src,en?'Enter an expression':'式を入力')
    const checkName=(n,pointOnly)=>{
     if(pointOnly)check(Array.isArray(model.objects.get(n)),'未定義の名前 '+n)
     if(n==='i'&&!model.lines.has(n))return
     if(variableOps.includes(model.parameters.get(n)?.op))return
     check(model.lets.has(n)||model.objects.has(n),'未定義の名前 '+n)
     check(model.lets.has(n)||Array.isArray(model.objects.get(n)),'式には点または中間式を指定　'+n)
    }
    checkName.triple=word=>triple29(word,model.objects)
    checkName.formatName=id=>expressionNameTex(id,model.lines)
    tex.push(expressionPreview(src,false,checkName))
   }catch(err){
    if(!submit)return
    preview.classList.add('invalid')
    preview.textContent=translate(err.message)
    input.setAttribute('aria-invalid','true');input.focus()
    return
   }
  }
  if(!submit){
   preview.append(renderMath(single?tex[0]+' \\in '+(imaginary?'i':'')+'\\mathbb{R}':tex.join(' = ')))
   return
  }
  const lhs=left.value.trim()
  const claim=imaginary?'re('+lhs+') = 0':single?'real('+lhs+')':lhs+' = '+right.value.trim()
  if(!insert('prove '+claim,'','prove',destination)){
   preview.classList.add('invalid')
   preview.textContent=translate($('notice').textContent)
   return
  }
  $('reference').close();activate('select')
 }
 for(const input of fields){
  input.id=input===left?'eqLeft':'eqRight'
  input.setAttribute('aria-label',single?(en?'Complex expression':'複素数の式'):input===left?(en?'Left side':'左辺'):(en?'Right side':'右辺'))
  input.placeholder=input===right?'abs2('+sample+')':sample+(imaginary?'-':single?'+':'*')+'conj('+sample+')'
  input.autocomplete='off';input.autocapitalize='off';input.spellcheck=false
  input.onfocus=()=>{active=input}
  input.oninput=()=>show()
  input.onkeydown=e=>{
   if(e.isComposing||e.key!=='Enter')return
   e.preventDefault()
   if(right&&input===left&&!right.value)right.focus()
   else show(true)
  }
 }
 const wrap=button(en?'Conjugate':'共役',()=>{
  const from=active.selectionStart,to=active.selectionEnd
  const selected=from!==to
  const part=selected?active.value.slice(from,to):active.value
  active.setRangeText('conj('+part+')',selected?from:0,selected?to:active.value.length,'end')
  if(!part)active.setSelectionRange(5,5)
  active.focus();show()
 })
 wrap.id='eqConjugate'
 wrap.append(el('code','conj('+sample+')'),renderMath('\\overline{'+mathName(sample)+'}'))
 const apply=button(en?'Set goal':'目標を設定',()=>show(true))
 apply.id='eqApply'
 row.append(left)
 if(right)row.append(el('span','='),right)
 actions.append(wrap,apply)
 box.append(row,preview,actions)
 show();left.focus()
}
function shapeGoal(op,destination){
 const en=english,similar=op==='similar'
 const box=goalDetail(similar?(en?'Prove similarity':'相似を証明'):goalNames[op],destination)
 const direction=el('select')
 if(similar){
  direction.id='similarMode'
  for(const [key,label] of [
   ['similar',en?'Either orientation':'指定しない'],
   ['direct_similar',en?'Direct (+)':'正（同じ向き）'],
   ['opposite_similar',en?'Opposite (−)':'負（逆向き）']
  ])direction.add(new Option(label,key))
  const row=el('label',en?'Orientation':'向き')
  row.append(direction)
  box.append(row)
 }
 const strict=el('input'),option=el('label')
 strict.type='checkbox';strict.id='strictGoal'
 option.append(strict,similar?(en?'Require both triangles to have nonzero area':'両方の三角形の面積が 0 でないことも示す'):
  (en?'Require every side to have nonzero length':'各辺の長さが 0 でないことも示す'))
 option.title=similar?(en?'Require both triangles to have noncollinear vertices':'両方の三角形で、3頂点が一直線上にないことも確かめる'):
  (en?'Require nonzero side lengths':'各辺の長さが 0 でないことも確かめる')
 const start=button(en?'Select vertices':'図で頂点を選ぶ',()=>{
  $('reference').close()
  activate('prove '+(strict.checked?'strict ':'')+(similar?direction.value:op),6,destination)
 })
 start.id='chooseVertices'
 box.append(option,start)
 ;(similar?direction:strict).focus()
}
function openReference(goals=false,replace=false){
 if(!goals)return openCommands49()
 if(typeof Option!=='undefined')selectPane25('proof')
 const en=english
 const {dialog,input,list}=referencePanel49('goals',en?'Set goal':'証明目標を設定',
  en?'Search commands or descriptions':'証明したい関係を検索（例：共線、parallel）')
 const destination=goalPlacement($('refHelp'),replace)
 const start=(key,count)=>activate(key,count,destination)
 const relation=op=>{
  const types=targets[op]
  const names=en?{p:'point',c:'circle',l:'line',o:'line or circle'}:{p:'点',l:'直線',c:'円',o:'直線または円'}
  const operands=/^p+$/.test(types)?(en?types.length+' points':types.length+'点'):[...types].map(t=>names[t]).join(' → ')
  const label=op==='equal'?(en?'Coincident points':'点の一致'):goalNames[op]
  return [label,operands,()=>start('prove '+op),op]
 }
 const shape=op=>{
  const [label,example]=relation(op)
  return [label,example,()=>shapeGoal(op,destination),op,true,'退化 strict']
 }
 const expressions=[
  [en?'Complex equality':'複素数の等式',en?'Enter both sides':'左辺と右辺を入力',()=>showEquation('equation',destination),'equation',true,'複素共役 共役複素数 conjugate conj(A)'],
  [en?'Real number':'実数','Im(z) = 0',()=>showEquation('real',destination),'real',true],
  [en?'Purely imaginary (including 0)':'純虚数（0 を含む）','Re(z) = 0',()=>showEquation('imaginary',destination),'imaginary',true]
 ]
 const points=['equal','collinear','cyclic','on_line','on_circle'].map(relation)
 const lines=['parallel','perpendicular','concurrent','tangent'].map(relation)
 const comparisons=[
  relation('equal_length'),
  relation('equal_product'),
  [en?'Equal measurements':'測定量の一致',en?'Distances or ratios':'距離・比',()=>compareMeasurements(destination),'equal distance ratio'],
  [en?'Equal angles':'角が等しい','∡ABC = ∡DEF',()=>start('equal_angles'),'angle',false,'角度が等しい 角の一致 等角 有向角 angle_directed dangle mod 180 360 directed'],
  [en?'Equal areas':'面積の一致',en?'Two triangles or two quadrilaterals':'三角形どうし・四角形どうし',()=>showMenu($('target'),[
  [en?'Triangles':'三角形',()=>start('prove equal_area',6)],
  [en?'Quadrilaterals':'四角形',()=>start('prove equal_area',8)]
 ]),'equal_area']
 ]
 const shapes=[
  [en?'Prove similarity':'相似を証明','△ABC ∽ △DEF',()=>shapeGoal('similar',destination),'similar',true,'向き 正相似 負の向き 同じ 逆相似 反対 鏡映 退化 strict similar_direct similar_opposite direct_similar opposite_similar'],
  shape('equilateral'),shape('rectangle')
 ]
 function render(){
  list.textContent=''
  const terms=input.value.toLowerCase().trim().split(/\s+/)
  for(const group of [expressions,points,lines,comparisons,shapes]){
   let first=true
   for(const [label,example,action,key,detail,aliases=''] of group){
    if(!commandTerms29(label+' '+example+' '+key+' '+aliases,terms))continue
    const item=button('',()=>{if(!detail)dialog.close();action()})
    if(detail)item.className='hasOptions'
    if(first&&list.children.length)item.dataset.groupStart=''
    first=false
    item.dataset.command=key
    item.append(el('span',label),el('span',example,'goalHint'))
    list.append(item)
   }
  }
  if(!list.children.length)list.textContent=en?'No matches':'該当する目標がありません'
  list.scrollTop=0
 }
 input.oninput=render
 input.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Enter'){e.preventDefault();list.querySelector('button')?.click()}
  if(e.key==='ArrowDown'){e.preventDefault();list.querySelector('button')?.focus()}
 }
 render()
 showReference49()
}
function insertExample(line,destination){
 const rows=code.value.split('\n'),proof=rows.findIndex(proofLine)
 let at
 if(proofLine(line)){
  const focus=writeGoal(rows,line,destination)
  if(!focus)return
  selectedGoalLine=focus
  at=focus-1
 }else{
  at=Math.min(cursor()-1,proof<0?rows.length:proof)
  const blank=rows[at]===''
  rows.splice(at,blank?1:0,line)
  if(!blank&&selectedGoalLine>at)selectedGoalLine++
 }
 code.value=rows.join('\n')
 const end=rows.slice(0,at+1).join('\n').length
 code.focus();code.setSelectionRange(end-line.length,end);changed()
}
// Never insert sample point names into a construction. Match only an output
// assignment, not the equality in a goal, an assumption or a let expression.
function assignment28(head){
 const m=head.match(/^\s*([A-Za-z]\w*['′]*)(?:\s+([A-Za-z]\w*['′]*))?\s*=\s*(.*)$/)
 if(!m||m[2]&&['prove','assume','calculate','let'].includes(m[1]))return
 return {pair:!!m[2],rhs:m[3]}
}
function arguments28({pair,rhs}){
 const [word,...args]=rhs.match(/\([^()]*\)|\S+/g)||[]
 const op=internal29(word)
 if(!op||paired(op)!==pair)return ''
 const en=isEnglish()
 const typeNames=en?{p:'point',l:'line',c:'circle',o:'line/circle',r:'point/circle',n:'angle',f:'scale',i:'integer',x:'expression'}:
  {p:'点',l:'直線',c:'円',o:'直線/円',r:'点/円',n:'角',f:'倍率',i:'整数',x:'式'}
 const sig=op==='point'?'x':grammar[op]||branches[op]
 if(typeof sig!=='string')return ''
 const slots=[...sig].map(k=>typeNames[k])
 if(op==='radical_axis'&&Array.isArray(model.objects.get(args[0])))slots[1]=typeNames.c
 // foot P AB and foot P A B are both valid.
 if(sig==='pl'&&args.length===2&&Array.isArray(model.objects.get(args[1])))slots.push(typeNames.p)
 if(op==='common_tangent')slots.push('external/internal','left/right/unique')
 else if(['intersection','intersections','contact','contacts','tangent_from'].includes(op)){
  const linear=sig==='oc'&&model.figure(args[0])?.kind==='l'
  const order=choicesFor('intersection',linear)
  const direction=en?'direction':'向き'
  slots.push(args.length<2?direction:order.join('/'))
  if(pair)slots.push(order.includes(args[2])?order.find(side=>side!==args[2]):direction)
 }
 return slots.slice(args.length).join(' ')
}
function clearHint28(){
 const row=$('paint').querySelector('[data-args28]')
 if(row)delete row.dataset.args28
}
// Only the empty workspace offers this snippet. The preview never enters a saved draft.
const starterCode=`unit A B C
D = midpoint A B
E = point (A+C)/2

let d = abs2(D-E)
let e = abs2(B-C)
prove parallel DE BC
prove 4*d = e`
function starterPreview(){
 code.placeholder=index===6&&!code.value?starterCode+(isEnglish()?'\n\nTab to insert example\nCtrl+Space for suggestions':'\n\nTab で例を挿入\nCtrl+Space で入力候補を表示'):''
}
const docsCache=new Map()
function editorDocs(){
 const en=isEnglish()
 if(!docsCache.has(en))docsCache.set(en,commandRows49())
 return docsCache.get(en)
}
function commandHelp(word,context){
 if(context==='first'&&word==='cyclic'){
  const item=editorDocs().find(r=>r.line==='unit A B C D')
  if(item)return {...item,line:item.line.replace('unit',word)}
 }
 if(context==='first'&&word==='prove')return {line:'prove collinear A B C',label:isEnglish()?'Proof goal':'証明する命題',note:isEnglish()?'For example, prove collinear A B C tests whether A, B and C lie on one line.':'例えば、3点 A、B、C が一直線上にあることを示すには prove collinear A B C と書きます。'}
 const name=preferred29(internal29(word))
 const head=context==='goal'?'prove '+name:context==='construction'?' = '+name:name
 return editorDocs().find(r=>{
  const line=r.line.replace('prove strict ','prove ')
  const start=context==='construction'?line.indexOf(' = '):0
  return start>=0&&line.startsWith(head,start)&&/^[ (]|^$/.test(line.slice(start+head.length))
 })
}
function commandToken(line){
 const m=line.split('#')[0].match(/^(\s*)(?:(prove\s+(?:strict\s+)?)|([A-Za-z]\w*['′]*(?:\s+[A-Za-z]\w*['′]*)?\s*=\s*))?([a-z][a-z_0-9]*)\b/)
 if(!m)return
 const context=m[2]?'goal':m[3]?'construction':'first'
 return {word:m[4],start:m[0].length-m[4].length,context}
}
const expressionTips={
 conj:['conj(z)','複素数 z の共役を返す。','Complex conjugate of z.'],
 abs2:['abs2(z)','複素数 z の絶対値の二乗を返す。','Squared absolute value of z.'],
 re:['re(z)','複素数 z の実部を返す。','Real part of z.'],
 im:['im(z)','複素数 z の虚部を返す。','Imaginary part of z.'],
 arg:['arg(z)','0 でない複素数 z の偏角を表す。','Argument of a nonzero complex number z.'],
 area:['area(ABC)','三角形 ABC の面積を返す。','Area of triangle ABC.'],
 area_signed:['area_signed(ABC)','三角形 ABC の符号付き面積。反時計回りを正とする。','Signed area of triangle ABC, positive counterclockwise.'],
 angle:['angle(ABC)','頂点 B の角 ABC を表す。','Angle ABC with vertex B.'],
 angle_directed:['angle_directed(ABC)','半直線 BA から BC への有向角を表す。','Directed angle from BA to BC.'],
 real:['real(z)','z が実数かどうかを判定する。','Test whether z is real.']
}
function editorDoc(word,context,fn){
 const entry=fn&&expressionTips[word]
 if(Array.isArray(entry))return {label:isEnglish()?'Function':'関数',line:entry[0],note:entry[isEnglish()?2:1]}
 return commandHelp(word,context)
}
function typoFix(line){
 if(model.warningKind!=='syntax'||parseInt(model.warning)!==line)return
 const row=code.value.split('\n')[line-1],token=commandToken(row)
 if(!token||token.word.length<3)return
 const {word,context,start}=token
 if(context==='first'&&(!/^\s*[a-z_]+\s+\S/.test(row)||/\s+on\s|=/.test(row)))return
 const options=context==='first'?['unit','point','triangle','var','var_unit','var_real','prove','calculate','draw','hide','order','angle','assume','let']:context==='goal'?Object.keys(targets):[...Object.keys(grammar),...Object.keys(branches),'point']
 if(options.includes(word)||options.includes(internal29(word))||model.lines.has(word)||context==='goal'&&/[=()<>!+*/^-]/.test(row.split('#')[0]))return
 function near(a,b){
  if(a.length>b.length)return near(b,a)
  if(b.length-a.length>1)return false
  let i=0
  while(i<a.length&&a[i]===b[i])i++
  if(a.length<b.length)return a.slice(i)===b.slice(i+1)
  return a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2)
 }
 const hits=[...new Set(options.map(preferred29))].filter(s=>near(word,s))
 if(hits.length===1)return {word,start,replacement:hits[0]}
}
function applyTypo(line,fix){
 const current=typoFix(line)
 if(!current||current.word!==fix.word||current.replacement!==fix.replacement)return
 const pos=code.value.split('\n').slice(0,line-1).reduce((n,s)=>n+s.length+1,0)+current.start
 code.setRangeText(fix.replacement,pos,pos+fix.word.length,'end')
 code.focus();changed()
}
function argumentSlot(before){
 if(/^[A-Za-z]\w*['′]*\s+on\s+$/.test(before))return {kind:'o',args:[],op:'on',more:false}
 if(/^order\s+/.test(before)&&!before.includes('='))return {kind:'p',args:before.trim().split(/\s+/).slice(1),op:'order',more:false}

 const assignment=assignment28(before)
 const goal=before.match(/^prove\s+(?:strict\s+)?(.*)$/)
 if(!assignment&&!goal)return
 const [name,...args]=(assignment?assignment.rhs:goal[1]).match(/\([^()]*\)|\S+/g)||[]
 const op=internal29(name)
 if(!op||assignment&&paired(op)!==assignment.pair)return
 let sig=assignment?grammar[op]||branches[op]:targets[op]
 if(typeof sig!=='string')return
 if(!assignment&&/^prove\s+strict\s/.test(before)&&![...similarGoals,'equilateral','rectangle','rect'].includes(op))return
 if(!assignment&&op==='equal'&&args.length===1&&model.parameters.has(args[0]))return
 if(assignment&&sig==='pl'&&Array.isArray(model.objects.get(args[1])))sig='ppp'
 if(op==='radical_axis'&&Array.isArray(model.objects.get(args[0])))sig='rc'
 if(op==='equal_area'&&args.length>=6)sig='pppppppp'
 const kind=sig[args.length]
 if(kind&&'plcor'.includes(kind))return {kind,args,op,more:args.length+1<sig.length}
}
function argumentChoices(slot,line,prefix){
 const {kind,args}=slot
 const names=new Map(),points=[]
 const allowed=k=>acceptsKind(kind,k)
 for(const [id,q] of model.objects){
  if(!(model.lines.get(id)<line))continue
  if((slot.op==='order'||slot.op==='arc_midpoint')&&(!model.freeUnit(id)||args.includes(id)))continue
  if(Array.isArray(q))points.push(id)
  if(allowed(type(q))&&id.startsWith(prefix))names.set(id,type(q))
 }
 const earlier=new Set(points)
 function implicit(id,ids){
  if(!id||!id.startsWith(prefix)||!ids.every(n=>earlier.has(n)))return
  const fig=model.figure(id)
  if(fig&&allowed(fig.kind))names.set(id,fig.kind)
 }
 if(kind!=='p'){
  for(const [id,ids] of baseEdges(model))implicit(id,ids)
  const base=model.base.slice(0,3)
  if(base.length===3)implicit(model.unitRow?unitGuideId():'('+base.join('')+')',base)
  for(const id of new Set(model.auxIds.values())){
   if(names.has(model.viewId(id)))continue
   const fig=model.figure(id)
   if(fig?.members.length)implicit(id,fig.members)
  }
  if(allowed('l')){
   // Bound work on large drawings. A typed prefix narrows the search.
   outer:for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
    if(names.size>=48)break outer
    const a=points[i],b=points[j]
    if(names.has(b+a))continue
    implicit(prefix&&!(a+b).startsWith(prefix)?b+a:a+b,[a,b])
   }
  }
 }
 if(slot.op==='equal'&&!args.length){
  for(const [id,m] of model.parameters)if(model.lines.get(id)<line&&id.startsWith(prefix)&&
    (m.op==='distance'||isRatio(m.op)))names.set(id,m.op==='distance'?'distance':'ratio')
 }
 // Prefer a side opposite the vertex for a perpendicular foot.
 const rank=n=>args.includes(n)?2:slot.op==='foot'&&args[0]&&n.includes(args[0])?1:0
 return [...names].sort(([a],[b])=>rank(a)-rank(b))
}
let argumentPick=null
function clearArgumentPreview(){
 svg.querySelectorAll?.('.argPreview').forEach(n=>n.classList.remove('argPreview'))
}
function previewArgument(name){
 clearArgumentPreview()
 if(!name)return
 let found=false
 for(const node of svg.querySelectorAll?.('[data-id]')||[]){
  const id=node.dataset.id
  if((model.extra.get(id)?.ref||id)===name){
   node.classList.add('argPreview');found=true
  }
 }
 if(!found){
  const fig=model.figure(name)
  const ids=fig?.members.length?fig.members:[...model.objects.keys()].filter(a=>name.startsWith(a)&&model.objects.has(name.slice(a.length))).flatMap(a=>[a,name.slice(a.length)])
  for(const node of svg.querySelectorAll?.('g[data-id]')||[])if(ids.includes(node.dataset.id))node.classList.add('argPreview')
 }
}
// Measure after hints have been inserted. Keep the edited row uncovered.
function fitCompletion(row){
 if(!row||!Number.isFinite(row.top)||!Number.isFinite(row.bottom)||row.top<0||row.bottom>innerHeight)return
 const above=row.top-7,below=innerHeight-row.bottom-7
 const up=below<menu.offsetHeight&&above>below
 const room=up?above:below
 if(room<36)return
 if(menu.offsetHeight>room)menu.style.maxHeight=room+'px'
 menu.style.top=(up?row.top-menu.offsetHeight-2:row.bottom+2)+'px'
 menu.style.left=Math.max(2,Math.min(innerWidth-menu.offsetWidth-5,parseFloat(menu.style.left)||0))+'px'
}
function suggestArguments(slot,prefix,pos,line,row,automatic){
 const choices=argumentChoices(slot,line,prefix)
 if(!choices.length||automatic&&choices.some(([n])=>n===prefix))return hideMenu()
 const en=isEnglish(),labels=en?{p:'Point',l:'Line',c:'Circle',distance:'Length',ratio:'Ratio'}:{p:'点',l:'直線',c:'円',distance:'長さ',ratio:'比'}
 const original=code.value
 function accept(name){
  if(composing||original!==code.value||code.selectionStart!==pos||code.selectionEnd!==pos)return
  const next=slot.more&&!/^[ \t]/.test(original.slice(pos))
  code.setRangeText(name+(next?' ':''),pos-prefix.length,pos,'end')
  code.focus({preventScroll:true});changed(true)
  if(next)complete(true,true)
 }
 const rect=code.getBoundingClientRect(),box=row?.getBoundingClientRect()
 const bottom=box?.bottom||rect.top+line*editorLineHeight-code.scrollTop
 const left=rect.left+Math.max(0,Math.min((rect.width||250)-120,(pos-code.value.lastIndexOf('\n',pos-1))*8-code.scrollLeft))
 menu.dataset.auto=automatic?'yes':'no'
 showMenu({left,bottom},choices.map(([n,k])=>[n,()=>accept(n),labels[k]]))
 menu.scrollTop=0
 argumentPick=new Map()
 for(const [i,[n]] of choices.entries()){
  const b=menu.children[i]
  argumentPick.set(n,b)
  b.onmouseenter=()=>previewArgument(n)
  b.onmouseleave=clearArgumentPreview
 }
 if(typeof Option!=='undefined'){
  const tip=el('small',en?'Select an object in the diagram to insert its name':'図形をクリックして名前を入力')
  tip.className='pickHint';menu.prepend(tip)
 }
 fitCompletion(box)
}
function drawingHelp(key){
 const en=isEnglish(),label=toolNames[key]
 const instructions={
  measure_angle:['角の一方の辺上の点、頂点、もう一方の辺上の点の順に選ぶ。','Select a point on one side of the angle, the vertex, then a point on the other side.'],
  select:['図形をクリックして選択する。動かせる点はドラッグで位置を調整する。','Click to select an object. Drag movable points to reposition them.'],
  pointExpr:['点の複素座標を式で指定する。例： (A+B)/2 は線分 AB の中点。','Enter a complex expression. For example, (A+B)/2 gives the midpoint of AB.'],
  objectList:['図形の選択や、非表示にした図形の再表示ができる。','Select an object or show a hidden object.'],
  point:['直線や円に縛られず、どこへでも動かせる点を置く。交点を作るには「交点」を選ぶ。','Place a point that can move freely, even if you click a line or circle. Use Intersect for an intersection.'],
  on:['直線や円の上で、点を置きたい位置をクリックする。','Click a line or circle where you want to place the point.'],
  contact:['円、点の順に選ぶ。円の外部の点からは接点が2つできるので、片方または両方を選ぶ。円周上の点では接点はその点だけ。','Select a circle, then a point. For an external point, choose either point of tangency or both. A point on the circle is itself the only point of tangency.'],
  delete:['削除する図形を選ぶ。','Select the object to delete.'],
  hide:['非表示にする図形を選ぶ。','Select the object to hide.'],
  segment:['線分の両端を順に選ぶ。','Select the two endpoints.'],
  polygon:['3点以上を順に選び、最初の点をもう一度押すか「確定」を押す。各辺を線分で描く。','Select at least three vertices in order. Click the first one again or choose Close polygon to draw the sides as segments.'],
  ray:['始点、半直線上のもう1点の順に選ぶ。','Select the endpoint, then a second point on the ray.'],
  origin:['座標が 0 の固定点を置く。','Place a fixed point at the origin (0).']
 }
 if(instructions[key])return {label,note:instructions[key][en?1:0]}
 const example=key==='angle'?commandHelp(key,'first'):commandHelp(key,'construction')||commandHelp(key,'first')
 if(example)return {...example,label}
}
// The textarea covers the highlighted text. Locate the token using its painted bounds.
function setupEditorHelp(){
 const tip=el('div')
 tip.id='commandTip';tip.hidden=true;tip.setAttribute('role','tooltip')
 document.body.append(tip)
 let current
 function close(){current=null;tip.hidden=true}
 function show(doc,r,beside,owner){
  if(!doc)return close()
  if(current===owner)return
  current=owner
  const parts=[]
  if(doc.label)parts.push(el('strong',doc.label))
  if(doc.line)parts.push(el('code',doc.line))
  parts.push(el('div',doc.note))
  tip.replaceChildren(...parts)
  tip.hidden=false
  const w=tip.offsetWidth,h=tip.offsetHeight
  let x=r.left,y=r.bottom+h+8<innerHeight?r.bottom+5:r.top-h-5
  if(beside&&(r.right+w+8<innerWidth||r.left>w+8)){
   x=r.right+w+8<innerWidth?r.right+5:r.left-w-5
   y=r.top
  }
  tip.style.left=Math.max(4,Math.min(x,innerWidth-w-6))+'px'
  tip.style.top=Math.max(4,Math.min(y,innerHeight-h-6))+'px'
 }
 for(const panel of [menu,$('tools')]){
  panel.addEventListener('mouseover',e=>{
   const item=e.target.closest('button')
   if(!item||panel.hidden||!panel.contains(item))return close()
   const doc=item.commandDoc||(item.toolKey?drawingHelp(item.toolKey):item.toolTip?{note:item.toolTip}:null)
   show(doc&&item.costNote?{...doc,note:doc.note+' '+item.costNote}:doc,item.getBoundingClientRect(),panel===menu,item)
  })
  for(const event of ['mouseleave','scroll','pointerdown'])panel.addEventListener(event,close)
 }
 new MutationObserver(close).observe(menu,{childList:true,attributes:true,attributeFilter:['hidden']})
 for(const event of ['mouseleave','scroll','input','keydown','pointerdown','blur'])code.addEventListener(event,close)
 code.addEventListener('mousemove',e=>{
  if(composing||e.buttons)return close()
  const i=Math.floor((e.clientY-code.getBoundingClientRect().top+code.scrollTop-parseFloat(getComputedStyle(code).paddingTop))/editorLineHeight)
  const row=$('paint').children[i]
  if(!row)return close()
  for(const node of row.querySelectorAll(':scope > b, :scope > em')){
   const r=node.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)continue
   if(current===node)return
   const token=commandToken(code.value.split('\n')[i]||'')
   const word=node.textContent,fn=/^\s*\(/.test(node.nextSibling?.textContent||'')&&Object.hasOwn(expressionTips,word)
   if(fn||token?.word===word)return show(editorDoc(word,token?.context,fn),r,false,node)
   break
  }
  close()
 })
}

// arg is an angle term, never a complex number. A completed arg(...) may
// itself contain nested complex expressions, e.g. arg(conj(z)/w).
function angleCompletions(before){
 const tokens=before.slice(5).match(/[A-Za-z][A-Za-z0-9_]*['′]*|\d+|\S/g)||[]
 if(!tokens.length)return ['arg','angle','angle_directed']
 if(tokens[0]==='angle'&&tokens.at(-1)==='=')return ['angle']
 return linearAngleSyntax(tokens,true)?['arg','angle_directed']:[]
}
// Slots that accept a fixed token or one specific class of parameters.
// An empty array means there is no named argument at this position.
function restrictedTokens(before,known){
 const params=ok=>[...model.parameters].filter(([n,m])=>known(n)&&ok(m.op)).map(([n])=>n)
 const equal=before.match(/^prove\s+equal\s+(\S+)\s+$/)
 if(equal&&known(equal[1])){
  const op=model.parameters.get(equal[1])?.op
  if(op==='distance'||isRatio(op))return params(k=>op==='distance'?k===op:isRatio(k))
 }
 const assignment=assignment28(before)
 if(!assignment)return
 const [word,...args]=assignment.rhs.match(/\([^()]*\)|\S+/g)||[]
 const op=internal29(word)
 if(!word||paired(op)!==assignment.pair)return
 if(grammar[op]?.[args.length]==='n'||
    (args.at(-1)==='-'&&grammar[op]?.[args.length-1]==='n'))return params(k=>k==='angle')
 if(Object.hasOwn(branches,op)&&args.length>=2){
  const linear=model.figure(args[0])?.kind==='l'
  const words=choicesFor(op,linear).map(s=>s.split(' '))
  const used=args.slice(2)
  return [...new Set(words.filter(row=>used.every((x,i)=>x===row[i])).map(row=>row[used.length]).filter(Boolean))]
 }
}
function complete(partial,automatic=false){
 if(!partial)return openReference()
 const pos=code.selectionStart,left=code.value.lastIndexOf('\n',pos-1)+1
 const head=code.value.slice(left,pos),prefix=head.match(/[A-Za-z0-9_'′]*$/)[0]
 const before=head.slice(0,head.length-prefix.length).trimStart()
 if(composing||head.includes('#')||code.selectionEnd!==pos||/[\w'′]/.test(code.value[pos]||''))return hideMenu()
 const assignment=assignment28(head),construction=assignment&&assignment.rhs===prefix
 const row=$('paint').children[cursor()-1]
 const end=!code.value[pos]||code.value[pos]==='\n'
 if(automatic&&row&&end&&assignment&&!construction){
  const hint=arguments28(assignment)
  if(hint)row.dataset.args28=(/\s$/.test(head)?'':' ')+hint
 }
 const goal=/^prove\s+(strict\s+)?$/.test(before)
 const strict=goal&&before.trim()==='prove strict'
 const first=!before
 const expression=/^(?:let\s+\w+['′]*\s*=|(?:calculate|assume|prove)\s+|\w+['′]*\s*=\s*point\s+)/.test(before)
 const operand=expression&&(/(?:^|[=+*/^(,!>\-])\s*$/.test(before)||/^(?:calculate|assume|prove|\w+['′]*\s*=\s*point)\s+$/.test(before))
 const tail=code.value.slice(pos).split('\n')[0]
 const slot=argumentSlot(before)
 if(automatic&&end&&row&&parseInt(model.warning)===cursor()&&
    (/^\s*(?:triangle|cyclic|order|unit|point|var(?:_unit|_real)?|prove|calculate)\s*$/.test(head)||
     /^\s*(?:triangle|cyclic)\s+\w+\s*(?:\w+\s*)?$/.test(head)||
     construction&&prefix.length===1))row.dataset.args28=''
 if(slot&&(end||!automatic)){
  if(automatic&&end&&row&&!prefix&&!row.dataset.args28)row.dataset.args28=isEnglish()?({p:'point',l:'line',c:'circle',o:'line/circle',r:'point/circle'})[slot.kind]:({p:'点',l:'直線',c:'円',o:'直線/円',r:'点/円'})[slot.kind]
  return suggestArguments(slot,prefix,pos,cursor(),row,automatic)
 }
 if(automatic&&!construction&&!goal&&prefix.length<2)return hideMenu()
 if(first&&(/^\s*(?:\w+['′]*\s*)?=/.test(tail)||/^\s+on\b/.test(tail)))return hideMenu()
 const lineNumber=cursor()
 const earlier=code.value.split('\n').slice(0,lineNumber-1)
 const constrained=earlier.some(l=>/^\s*assume\s+[^=]+=/.test(l.split('#')[0])&&!pairedOutput(l))
 const afterGoal=earlier.some(proofLine)
 const known=n=>model.lines.has(n)&&model.lines.get(n)<lineNumber
 if(automatic&&/\b(?:area|area_signed|angle|angle_directed|dangle)\s*\([^()]*$/.test(before))return hideMenu()
 if(automatic&&!construction&&known(prefix))return hideMenu()
 const triple=expression&&before.match(/\b(?:area|area_signed|angle|angle_directed|dangle)\s*\(([^()]*)$/)
 const fixed=restrictedTokens(before,known)
 const comparison=/^prove\s+.*(?:!=|>)\s*\(*\s*$/.test(before)
 const modulus=/^prove\s+.*\b(?:dangle|arg|angle_directed)\s*\(.*\)\s+mod\s+$/.test(before)
 const tokens=before.match(/[A-Za-z][A-Za-z0-9_]*['′]*|\d+|\S/g)||[]
 const closedTurn=/^prove\s/.test(before)&&/\b(?:angle|angle_directed|dangle|arg)\s*\(/.test(before)&&
  !tokens.reduce((stack,t,i)=>{
   if(t==='(')stack.push(tokens[i-1])
   if(t===')')stack.pop()
   return stack
  },[]).includes('arg')
 const functions=['area','area_signed','conj','abs2','re','im']
 if(!constrained&&/^prove\s/.test(before))functions.push(...angleCompletions(before))
 if(goal&&!strict)functions.push('real')
 let choices
 if(goal){
  choices=constrained?(strict?[]:['real','conj','abs2','re','im','area','area_signed']):strict?['similar','similar_direct','similar_opposite','rectangle','rect','equilateral']:
   ['collinear','cyclic','parallel','perpendicular','concurrent','similar','similar_direct','similar_opposite',...Object.keys(targets),'strict',...functions]
 }else if(construction){
  const common=assignment.pair?['intersections','contacts']:['foot','midpoint','meet','line','circle','perp','parallel','intersection']
  choices=automatic&&!prefix?common:
   [...common,...Object.keys(grammar),...Object.keys(branches),'point'].filter(op=>paired(op)===assignment.pair)
 }else if(first){
  choices=afterGoal?['prove','calculate']:['unit','point','triangle','var','var_real','var_unit','order','let','calculate','assume','prove','angle','draw','hide']
 }else if(operand){
  choices=functions
 }else if(automatic||/^(?:var|var_unit|var_real|unit_var|real_var|unitvar|realvar|let|point|angle|triangle|unit|cyclic)\s+[^=]*$/.test(before))return hideMenu()
 else choices=[]
 if(constrained)choices=choices.filter(n=>!['arg','angle_directed'].includes(n))
 if(closedTurn&&!goal)choices=operand&&!constrained?angleCompletions(before):[]
 if(triple||fixed||comparison||modulus||/\^\s*$/.test(before))choices=[]
 const commands=[...new Set(choices.map(preferred29))]
 // Standard names outrank aliases (unit before unitvar, point before point_reflect).
 // A trailing underscore requests a suffix, so var_ must not complete to var.
 const term=prefix.replaceAll('_','')
 const matches=name=>{
  const compact=name.replaceAll('_','')
  return name.startsWith(prefix)||term&&compact.startsWith(term)&&(!prefix.endsWith('_')||compact.length>term.length)
 }
 const list=commands.filter(matches)
 for(const s of commands){
  const old=internal29(s)
  if(old!==s&&matches(old)&&!list.includes(s))list.push(s)
 }
 const nameStart=list.length
 const literals=modulus?['180','360']:comparison?['0']:fixed
 if(literals){
  for(const n of literals)if(n.startsWith(prefix))list.push(n)
 }else if(!construction&&!first&&!strict&&!/\^\s*$/.test(before)){
  const pointSlot=triple&&triple[1].trim().split(/[\s,]+/).filter(Boolean).length<3
  const scalar=operand&&!closedTurn&&!triple
  const drawing=/^(?:hide|draw)\s+(?:(?:segment|ray)\s+(?:\S+\s+)?)?$/.test(before)
  if(pointSlot||scalar||drawing)for(const n of model.lines.keys()){
   if(!known(n)||!n.startsWith(prefix))continue
   if(Array.isArray(model.objects.get(n))||
      scalar&&(model.lets.has(n)||variableOps.includes(model.parameters.get(n)?.op))||
      drawing&&model.objects.has(n)&&!/^\w+\s+(segment|ray)\s/.test(before))list.push(n)
  }
 }
 if(!list.length&&automatic)return hideMenu()
 const r=code.getBoundingClientRect()
 const style=typeof getComputedStyle==='function'?getComputedStyle(code):null
 const column=head.length-prefix.length
 const dx=style?parseFloat(style.paddingLeft)+parseFloat(style.fontSize)*.6*column-code.scrollLeft:0
 const line=row?.getBoundingClientRect()
 const anchor={left:Math.max(r.left,r.left+dx),bottom:Math.min(r.bottom||Infinity,line?.bottom||r.top+cursor()*editorLineHeight-code.scrollTop)}
 if(automatic&&construction&&end&&row)row.dataset.args28=''
 menu.dataset.auto=automatic?'yes':'no'
 const describe=op=>op==='point'?(isEnglish()?'Point by expression':'式で指定'):toolNames[op==='incenter'?'inc':op]
 const original=code.value
 const proofHint=s=>{
  if(s==='strict')return isEnglish()?'Require nonzero area or side lengths':'面積や辺の長さが 0 でないことも示す'
  if(s==='rect')return goalNames.rectangle+' · A B C D'
  if(s==='equal_length')return goalNames.equal_length+' · A B C D'
  if(functions.includes(s))return ({arg:'arg(u) = arg(v)',abs2:'abs2(u) = abs2(v)',area:'area(ABC) = area(DEF)',area_signed:'area_signed(ABC) = 0',real:'real(u/v)',conj:'conj(u) = v',re:'re(u) = 0',im:'im(u) = 0',angle:'angle(ABC) = angle(DEF)',angle_directed:'angle_directed(ABC) = angle_directed(DEF) mod 180'})[s]
  const doc=commandHelp(s,'goal')
  const example=doc?.line.replace(/^prove (strict )?/,'').slice(s.length).trim()
  const label=goalNames[internal29(s)]||doc?.label
  return [label,example].filter(Boolean).join(' · ')
 }
 if(automatic&&row&&end&&parseInt(model.warning)===lineNumber&&(goal||construction||first)&&list.length)row.dataset.args28=''
 // A declared name and a function may share spelling. Bind the action
 // to its menu entry, so selecting the name never inserts a parenthesis.
 const overlaps=new Set(list.slice(nameStart).filter(n=>commands.includes(n)))
 const hint=(s,i)=>{
  if(!overlaps.has(s))return construction?describe(internal29(s)):goal?proofHint(s):''
  if(i<nameStart)return functions.includes(s)?s+'(…)':proofHint(s)
  if(Array.isArray(model.objects.get(s)))return isEnglish()?'Point':'点'
  return isEnglish()?'Value':'値'
 }
 showMenu(anchor,list.map((s,i)=>[s,()=>{
  if(composing||code.value!==original||code.selectionStart!==pos||code.selectionEnd!==pos)return
  const fn=!first&&!construction&&i<nameStart&&functions.includes(s)
  const suffix=fn?(/^\s*\(/.test(tail)?'':'('):
   i<nameStart&&!/^[ \t]/.test(tail)?' ':''
  code.setRangeText(s+suffix,pos-prefix.length,pos,'end')
  code.focus();changed()
  if(i<nameStart&&(construction||goal||s==='prove'))complete(true,true)
 },hint(s,i)]))
 list.forEach((word,i)=>{
  if(i>=nameStart)return
  const context=first?'first':construction?'construction':'goal'
  if(menu.children[i])menu.children[i].commandDoc=editorDoc(word,context,!first&&!construction&&functions.includes(word))
 })
 menu.scrollTop=0
 // Keep the active line visible when editing near the bottom of the screen.
 fitCompletion(line)
}
code.addEventListener?.('wheel',()=>{if(argumentPick)hideMenu()})
code.addEventListener?.('compositionstart',()=>{composing=true;clearHint28();hideMenu()})
code.addEventListener?.('compositionend',()=>{composing=false;changed(true)})
code.oninput=e=>{
 if(composing||e.isComposing){stop();discardReports();clearResult();forgetCoordinates();pointRows();paint();return}
 // Paste, drop and cut are complete edits. Never merge the preceding or
 // following keystrokes into the same undo entry.
 const separate=['insertFromPaste','insertFromDrop','deleteByCut'].includes(e.inputType)
 if(separate)lastInput=0
 changed(true)
 if(separate)lastInput=0
 if(e.inputType==='insertText'||e.inputType==='deleteContentBackward')complete(true,true)
 else hideMenu()
}
document.onkeydown=e=>{
 if($('dialog').open||$('settings').open||$('reference').open||e.isComposing||composing||e.keyCode===229||$('formulaView').open)return
 const ctrl=e.ctrlKey||e.metaKey,key=e.key.toLowerCase()
 if(e.target?.closest?.('#points input[type=number]')){
  // Text editing keys belong to the focused field, even if a point is
  // selected. Commit a pending numeric value before taking a JSON snapshot.
  if(ctrl&&key==='s'){
   e.preventDefault()
   if(!Number.isFinite(e.target.valueAsNumber)){
    notice(isEnglish()?'Enter a number before saving.':'数値を入力してから保存してください。')
    return
   }
   e.target.blur()
   save()
  }
  return
 }
 if(helpKey49(e))return
 if(e.target===code&&key==='tab'&&!e.shiftKey&&!ctrl&&!e.altKey&&menu.hidden&&index===6&&!code.value){
  e.preventDefault();code.setRangeText(starterCode,0,0,'end');changed(true);return
 }
 if(key==='f2'&&!ctrl&&!e.altKey&&(e.target===code||!e.target?.closest?.('input,textarea,select,[contenteditable]'))){
  e.preventDefault();hideMenu();renamePoint(e.target===code?'':selected,e.target===code);return
 }
 if(key==='f1'&&e.target===code){e.preventDefault();hideMenu();openCommands49();return}
 if(e.target===code&&['escape','enter','tab','arrowleft','arrowright','home','end'].includes(key))clearHint28()
 if(ctrl&&key==='enter')hideMenu()
 if(!menu.hidden&&menu.dataset.auto==='yes'&&e.target===code&&['arrowleft','arrowright','home','end','enter'].includes(key)&&focusIndex<0){
  hideMenu()
  if(!ctrl)return
 }
 if(!menu.hidden&&e.target===code&&key==='tab'&&!e.shiftKey){
  const item=menu.querySelectorAll('button')[Math.max(focusIndex,0)]
  if(item){e.preventDefault();item.click();return}
 }
 if(!$('menu').hidden&&['arrowup','arrowdown','enter'].includes(key)){
  const buttons=Array.from(menu.querySelectorAll('button'))
  if(!buttons.length)return
  e.preventDefault()
  if(key==='enter'){buttons[Math.max(0,focusIndex)].click();return}
  focusIndex=focusIndex<0&&key==='arrowup'?buttons.length-1:(focusIndex+(key==='arrowdown'?1:-1)+buttons.length)%buttons.length
  buttons.forEach((b,i)=>b.classList.toggle('focus',i===focusIndex))
  if(argumentPick)previewArgument([...argumentPick.keys()][focusIndex])
  buttons[focusIndex].scrollIntoView({block:'nearest'});return
 }
 if(typeof Option!=='undefined'&&ctrl&&key==='enter'){
  if(!$('intro25').hidden)studyView()
  selectPane25('proof')
 }
 if(studyPage&&menu.hidden&&(key==='escape'||(ctrl&&['enter',' '].includes(key)))){
  work25()
  if(key==='escape')return
 }
 if(key==='escape'&&menu.hidden&&typeof Option!=='undefined'&&!$('intro25').hidden){studyView();return}
 if(key==='escape'&&widePanel&&menu.hidden){widen(widePanel);return}
 if(key==='escape'){hideMenu();activate('select');return}
 if(ctrl){
  const fn={z:e.shiftKey?redo:undo,y:redo,o:()=>$('load').click(),s:save,enter:()=>{if(!job)$('proveHere').click()},' ':()=>complete(true)}[key]
  if(fn){e.preventDefault();fn()}
 }else if(key==='delete'&&e.target!==code&&selected&&menu.hidden){e.preventDefault();removeObject(selected)}
}
let panelSize=[16,24,40]
function layout(values){
 panelSize=values
 const [a,b,h]=values
 document.documentElement.classList.toggle('photoLayout',a===16&&b===24)
 document.documentElement.style.cssText='--left:'+a+'%;--right:'+b+'%;--top:'+h+'%'
 try{localStorage.setItem(storageKey+'.layout24',JSON.stringify(values))}catch{}
}
function boot(){
 setupEditorHelp()
 const logo=$('mrLogo')
 logo.onclick=mr.click
 document.addEventListener('pointerdown',e=>{
  if(!$('mrSpeech').hidden&&!logo.contains(e.target))mr.hide()
 },true)
 code.addEventListener('beforeinput',mr.hide)
 const mark=$('geoMark')
 if(mark?.outerHTML){
  const link=el('link')
  link.rel='icon'
  link.href='data:image/svg+xml,'+encodeURIComponent(mark.outerHTML)
  document.head.append(link)
 }
setupDesk()
setupCalculations()
$('settingsButton').onclick=()=>{
 updateModeHint()
 $('settings').showModal()
}
$('resetPanels').onclick=()=>{layout([16,24,40]);$('settings').close()}

for(const id of ['west','east','sash']){
 const bar=$(id)
 bar.ondblclick=()=>layout([16,24,40])
 bar.onpointerdown=e=>{bar.setPointerCapture(e.pointerId);e.preventDefault()}
 bar.onpointermove=e=>{
  if(!bar.hasPointerCapture(e.pointerId))return
  const r=document.querySelector('main').getBoundingClientRect()
  const pane=document.querySelector('main')
  if(id==='sash'){
   const height=Math.max(1,Math.min(r.height-2,e.clientY-r.top))
   layout([panelSize[0],panelSize[1],100*height/r.height])
   return
  }
  const width=r.width
  const pointer=e.clientX-r.left+pane.scrollLeft
  const a=$('left').getBoundingClientRect().width
  const b=$('top').getBoundingClientRect().width
  const pct=v=>100*v/width
  if(id==='west'&&!b){
   layout([pct(Math.max(1,Math.min(width-3,pointer))),panelSize[1],panelSize[2]])
  }else if(id==='west'){
   const left=Math.max(1,Math.min(a+b-1,pointer))
   layout([pct(left),pct(a+b-left),panelSize[2]])
  }else{
   const middle=Math.max(1,Math.min(width-a-3,pointer-a-1))
   layout([a?pct(a):panelSize[0],pct(middle),panelSize[2]])
  }
 }
}
toolbar()

try{
 loadLocal()
 const sizing=JSON.parse(localStorage.getItem(storageKey+'.layout24'))
 layout(!sizing||sizing.join()==='30,25,40'?[16,24,40]:sizing)
}catch{notice('保存設定を読み込めない')}
if(getComputedStyle(document.querySelector('main')).display!=='grid')return
const first=!drafts.has(index)
if(first)index=6
restore(drafts.get(index)||sample(index));checkpoint();connect()
setupStudy25(first)
setupPicker28()
$('startup').remove()
if(!static24&&location.protocol==='http:' && location.port!=='8713'){
 $('saved').title=english?'Each port has its own drafts. Transfer work as JSON.':'ポートごとに自動保存先が異なる。移動には JSON 保存を使う。'
 notice(english?'Port '+location.port+' has separate drafts. Press Ctrl+S before leaving.':'別ポート '+location.port+' で起動。自動保存先が異なるため、終了前に Ctrl+S で保存')
}
window.addEventListener('pagehide',()=>{
 // Reload may bypass the normal change event of a focused numeric field.
 const field=document.activeElement
 if(!clearingHistory&&field?.matches('#points input[type=number]')&&Number.isFinite(field.valueAsNumber))field.blur()
 saveLocal()
 if(job)stop()
})
}
boot()
