# Mr.ComplexBash コード例集

[README に戻る](../README.md)

[コードマニュアルに戻る](CODE_MANUAL.md)

各例は単独で実行できます。試したい例のコードをすべてコピーし、空のコード欄に貼り付けてください。

<a id="midpoint"></a>

## 中点を作図する

```text
unit A B
M = midpoint A B
calculate M
prove equal_length A M M B
```

## 中点から両端までの距離の二乗を比べる

```text
unit A B C
M = midpoint B C
prove abs2(B-M) = abs2(M-C)
```

## 2本の線分の長さを比べる

```text
unit A B C
M = midpoint A B
prove equal_length A M M B
```

## 点が直線上にあることを確かめる

```text
unit A B C
M = midpoint B C
l = line A M
prove on_line M l
```

## 複素数の式で点を置く

```text
unit A B
C = point A^2/B
prove equal_length A B A C
```

## 単位円に点を追加する

```text
unit A B C
unit D
prove cyclic A B C D
```

## 実変数で直線上の点を動かす

```text
var z
var_real t
A = point z
B = point conj(z)
P = point A+t*(B-A)
prove collinear A B P
```

## 共役複素数の式を確かめる

```text
var z
var_real t
var_unit u
prove conj(z+t*u) = conj(z)+t/u
```

## 共役複素数を使って二等辺三角形を作る

```text
var_unit z
A = point 1
B = point z
C = point conj(z)
prove equal_length A B A C
```

## 二円の交点

```text
unit A B C
c = circle_center A B
d = circle_center B A
X Y = intersections c d left right
prove perpendicular XY AB
```

## 直線と円の交点

```text
unit A B C
O = circumcenter A B C
P Q = intersections OA (ABC) forward backward
prove equal P A
```

## 既知の交点からもう一方を求める

```text
unit A B C
O = circumcenter A B C
Q = second OA (ABC) A
prove collinear A O Q
```

## 円の外の点から引いた接線の接点を求める

```text
unit A B C
O = circumcenter A B C
P = dilate A O 2
T U = contacts (ABC) P left right
prove perpendicular OT PT
```

## 式に名前を付ける

```text
unit A B C
let u = (A+B)/2
calculate conj(u)
```

## 計算と証明を組み合わせる

```text
var_real x y
var_unit u v
var z w
calculate x+y
prove real(x+y)
prove u*conj(u) = 1
calculate conj(z+w)
```

## 一つの作図で複数の目標を調べる

```text
unit A B C
M = midpoint B C
prove collinear B M C
prove equal_length B M M C
calculate M-A
```

## 符号付き面積

```text
A = point 0
B = point 2
C = point 3*i
let s = area_signed(ACB)
prove s + area(ABC) = 0
```

## 面積の比較

```text
unit A B C
M = midpoint A B
prove area(AMC) = area(BMC)
```

## 有向角の向きを逆にする

```text
unit A B C
prove angle_directed(ABC) + angle_directed(CBA) = 0 mod 360
```

## 同じ弦に対する円周角を比べる

```text
unit A B C D
prove angle_directed(BAC) = angle_directed(BDC) mod 180
```

## 偏角の比較

```text
unit A B C
prove arg((C-B)/(A-B)) = arg((B-C)/(B-A))
```

## 補助作図と図の表示

```text
unit A B C
P on BC  # @problem
M = midpoint A P  # @aux
draw segment A P
draw ray B M
draw (ABC)
hide P
prove collinear A M P
```

## 有向角の等しさから平行を示す

有向角 ABC と DCB が 180° を法として等しいと仮定し、直線 AB と CD が平行であることを示します。

```text
unit A B C D
let u = (C-B)/(A-B)
let v = (B-C)/(D-C)
assume im(u/v) = 0
prove real((D-C)/(A-B))
```

## 複数の等式を仮定する

```text
var_real x y z
assume x+y = 5
assume y+z = 7
calculate z-x
prove z-x = 2
prove 2*z-2*x = 4
```

[README に戻る](../README.md)
