# Mr.ComplexBash code examples

[Back to README](../README_EN.md)

[Back to the code manual](CODE_MANUAL_EN.md)

Each example runs on its own. Copy one example and paste it into an empty code editor.

<a id="midpoint"></a>

## Construct a midpoint

```text
unit A B
M = midpoint A B
calculate M
prove equal_length A M M B
```

## Compare squared distances from a midpoint to the endpoints

```text
unit A B C
M = midpoint B C
prove abs2(B-M) = abs2(M-C)
```

## Compare lengths

```text
unit A B C
M = midpoint A B
prove equal_length A M M B
```

## Check that a point lies on a line

```text
unit A B C
M = midpoint B C
l = line A M
prove on_line M l
```

## Define a point with a complex expression

```text
unit A B
C = point A^2/B
prove equal_length A B A C
```

## Add a point to the unit circle

```text
unit A B C
unit D
prove cyclic A B C D
```

## Move a point along a line with a real variable

```text
var z
var_real t
A = point z
B = point conj(z)
P = point A+t*(B-A)
prove collinear A B P
```

## Verify an identity involving complex conjugation

```text
var z
var_real t
var_unit u
prove conj(z+t*u) = conj(z)+t/u
```

## Use complex conjugates to construct an isosceles triangle

```text
var_unit z
A = point 1
B = point z
C = point conj(z)
prove equal_length A B A C
```

## Intersect two circles

```text
unit A B C
c = circle_center A B
d = circle_center B A
X Y = intersections c d left right
prove perpendicular XY AB
```

## Intersect a line and a circle

```text
unit A B C
O = circumcenter A B C
P Q = intersections OA (ABC) forward backward
prove equal P A
```

## Find the second intersection

```text
unit A B C
O = circumcenter A B C
Q = second OA (ABC) A
prove collinear A O Q
```

## Find the points of tangency

```text
unit A B C
O = circumcenter A B C
P = dilate A O 2
T U = contacts (ABC) P left right
prove perpendicular OT PT
```

## Name an expression

```text
unit A B C
let u = (A+B)/2
calculate conj(u)
```

## Combine calculations and proofs

```text
var_real x y
var_unit u v
var z w
calculate x+y
prove real(x+y)
prove u*conj(u) = 1
calculate conj(z+w)
```

## Check several goals for one construction

```text
unit A B C
M = midpoint B C
prove collinear B M C
prove equal_length B M M C
calculate M-A
```

## Compute a signed area

```text
A = point 0
B = point 2
C = point 3*i
let s = area_signed(ACB)
prove s + area(ABC) = 0
```

## Compare areas

```text
unit A B C
M = midpoint A B
prove area(AMC) = area(BMC)
```

## Reverse a directed angle

```text
unit A B C
prove angle_directed(ABC) + angle_directed(CBA) = 0 mod 360
```

## Compare directed angles subtended by a chord

```text
unit A B C D
prove angle_directed(BAC) = angle_directed(BDC) mod 180
```

## Compare arguments of complex numbers

```text
unit A B C
prove arg((C-B)/(A-B)) = arg((B-C)/(B-A))
```

## Mark an auxiliary step and choose what to display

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

## Prove that two lines are parallel using directed angles

Assume that directed angles ABC and DCB are equal modulo 180°. Show that lines AB and CD are parallel.

```text
unit A B C D
let u = (C-B)/(A-B)
let v = (B-C)/(D-C)
assume im(u/v) = 0
prove real((D-C)/(A-B))
```

## Assume several equations at once

```text
var_real x y z
assume x+y = 5
assume y+z = 7
calculate z-x
prove z-x = 2
prove 2*z-2*x = 4
```

[Back to README](../README_EN.md)
