globalThis.lessons25 = {
  "19G1": {
    "url": "https://www.imo-official.org/assets/documents/problems/2019/IMO2019SL.pdf#page=10",
    "ja": {
      "title": "二本の接線の交点",
      "python": [
        "円 $\\Gamma$ を単位円とし、まず円周上に五点 $A,D,F,G,E$ をとる。直線 $FG$ と直線 $AD,AE$ との交点をそれぞれ $B,C$ とする。",
        "円 $BDF$ の $F$ における接線と円 $CEG$ の $G$ における接線を引き、交点を $T$ とする。Mr.ComplexBash で直線 $AT$ と $BC$ の平行性を確かめる。"
      ],
      "finish": [
        "以上の計算から、$AT\\parallel BC$ である。"
      ]
    },
    "en": {
      "title": "Two tangents and a parallel to the base",
      "python": [
        "Take $\\Gamma$ as the unit circle and choose $A,D,F,G,E$ on it. Intersect $FG$ with $AD,AE$ to obtain $B,C$, respectively.",
        "Let $T$ be the intersection of the tangent to $(BDF)$ at $F$ and the tangent to $(CEG)$ at $G$. Use Mr.ComplexBash to check that $AT$ is parallel to $BC$."
      ],
      "finish": [
        "The calculation gives $AT\\parallel BC$."
      ]
    },
    "linkOnly": true
  },
  "19G2c": {
    "url": "https://www.imo-official.org/assets/documents/problems/2019/IMO2019SL.pdf#page=10",
    "ja": {
      "title": "二つの内接円を横切る直線",
      "python": [
        "三角形 $ABC$ の内心を $H$ とする。$BD/BA=BF/BC=\\cos\\angle ABC$ だから、$\\angle ABC$ の二等分線に関して折り返し、$B$ を中心に $\\cos\\angle ABC$ 倍すると、$A,C$ はそれぞれ $D,F$ に移る。",
        "したがって $H$ の像 $I$ は三角形 $BDF$ の内心である。折り返しで角の向きが逆になるので、複素共役を使って",
        "$$\\frac{I-B}{D-B}=\\overline{\\left(\\frac{H-B}{A-B}\\right)}$$",
        "と書ける。頂点 $C$ でも同様に三角形 $CDE$ の内心 $J$ を求める。",
        "$I,J$ からそれぞれ $DF,DE$ に下ろした垂線の足が接点 $M,N$ である。直線 $MN$ と各内接円とのもう一つの交点 $P,Q$ を求め、Mr.ComplexBash で弦 $MP,NQ$ の長さを比較する。"
      ],
      "finish": [
        "以上の計算から、$MP=NQ$ である。"
      ]
    },
    "en": {
      "title": "Equal chords of two incircles",
      "python": [
        "Let $H$ be the incenter of $ABC$. Since $BD/BA=BF/BC=\\cos\\angle ABC$, reflecting in the bisector of $\\angle ABC$ and then scaling about $B$ by $\\cos\\angle ABC$ sends $A,C$ to $D,F$, respectively.",
        "The image $I$ of $H$ is the incenter of $BDF$. Reflection reverses orientation, so the two ratios are complex conjugates.",
        "$$\\frac{I-B}{D-B}=\\overline{\\left(\\frac{H-B}{A-B}\\right)}.$$",
        "Repeating the construction at $C$ gives the incenter $J$ of $CDE$.",
        "Project $I$ onto $DF$ and $J$ onto $DE$ to obtain the points of tangency $M,N$. Find the second intersections $P,Q$ of $MN$ with the respective incircles and use Mr.ComplexBash to compare the lengths of the chords $MP,NQ$."
      ],
      "finish": [
        "The calculation gives $MP=NQ$."
      ]
    },
    "linkOnly": true
  },
  "19G3e": {
    "url": "https://www.imo-official.org/assets/documents/problems/2019/IMO2019SL.pdf#page=10",
    "ja": {
      "title": "二つの角の条件から共円性を示す",
      "python": [
        "$P$ を通り $AB$ に平行な直線と $BB_1$ の交点を $Q$ とする。",
        "$P_1$ は直線 $PB_1$ 上にあるから、あとは $CP_1$ の方向が分かればよい。$P_1,B_1,P$ はこの順に並び、$P$ と $B$ は直線 $AC$ の同じ側にある。よって $P_1P$ から $P_1C$ への回転と $AB$ から $AC$ への回転は向きが同じである。",
        "仮定より回転角も等しいので、$P-B_1$ に $(C-A)/(B-A)$ を掛ければ $P_1C$ に平行なベクトルが得られる。そこで",
        "$$D=C+(P-B_1)\\frac{C-A}{B-A}$$",
        "とおくと $P_1=PB_1\\cap CD$ である。同様に",
        "$$E=C+(Q-A_1)\\frac{C-B}{A-B}$$",
        "とおくと $Q_1=QA_1\\cap CE$ である。",
        "$P_1$ が直線 $PQ$ 上にあれば、$PB_1\\parallel AB$ より $CD$ が $AC$ と一致し、$P_1=B_1$ となってしまう。よって三点 $P,Q,P_1$ は円を定める。Mr.ComplexBash で $Q_1$ もこの円周上にあることを確かめる。"
      ],
      "finish": [
        "したがって、四点 $P,Q,P_1,Q_1$ は同一円周上にある。"
      ]
    },
    "en": {
      "title": "A cyclic quadrilateral from two angle conditions",
      "python": [
        "The parallel to $AB$ through $P$ meets $BB_1$ at $Q$.",
        "Since $P_1$ lies on $PB_1$, it suffices to find the direction of $CP_1$. The points $P_1,B_1,P$ lie in that order, and $P$ and $B$ lie on the same side of $AC$. Hence the turn from $P_1P$ to $P_1C$ is in the same direction as the turn from $AB$ to $AC$.",
        "The angles are equal by hypothesis. Multiplying $P-B_1$ by $(C-A)/(B-A)$ therefore gives a vector parallel to $P_1C$. Set",
        "$$D=C+(P-B_1)\\frac{C-A}{B-A}$$",
        "and intersect $PB_1$ with $CD$ to obtain $P_1$. Similarly, set",
        "$$E=C+(Q-A_1)\\frac{C-B}{A-B}$$",
        "and intersect $QA_1$ with $CE$ to obtain $Q_1$.",
        "If $P_1$ lay on $PQ$, we would have $PB_1\\parallel AB$, so $CD$ would coincide with $AC$ and force $P_1=B_1$. Hence $P,Q,P_1$ determine a circle. Mr.ComplexBash verifies that $Q_1$ lies on it."
      ],
      "finish": [
        "Hence $P,Q,P_1,Q_1$ lie on a common circle."
      ]
    },
    "linkOnly": true
  },
  "19G4": {
    "url": "https://www.imo-official.org/assets/documents/problems/2019/IMO2019SL.pdf#page=10",
    "ja": {
      "title": "三つの対称点と外接円（未解決）",
      "python": [
        "外接円を単位円とし、問題文のとおりに $A_2,B_2,C_2$ を作図する。",
        "点 $A_2$ の外接円に対する方べきは $|A_2|^2-1$ である。コードではこの値を計算する。"
      ],
      "finish": [
        "三点のうち少なくとも一点が外接円上またはその外部にあることは、次の不等式と同値である。$$\\max\\{|A_2|^2,|B_2|^2,|C_2|^2\\}\\ge 1.$$Mr.ComplexBash では、この不等式はまだ証明できていない。"
      ]
    },
    "en": {
      "title": "Three reflections and the circumcircle (unsolved)",
      "python": [
        "Take the circumcircle as the unit circle and construct $A_2,B_2,C_2$ as in the problem.",
        "The code computes the power of $A_2$ with respect to the circumcircle, namely $|A_2|^2-1$."
      ],
      "finish": [
        "The claim that at least one point lies on or outside the circumcircle is equivalent to the inequality$$\\max\\{|A_2|^2,|B_2|^2,|C_2|^2\\}\\ge 1.$$Mr.ComplexBash has yet to prove this inequality."
      ]
    },
    "linkOnly": true
  },
  "19G5forward": {
    "url": "https://www.imo-official.org/assets/documents/problems/2019/IMO2019SL.pdf#page=10",
    "ja": {
      "title": "対角線上の点と面積の等式",
      "python": [
        "ここでは $P$ が線分 $CE$ 上にあると仮定して、面積の等式を導く。以下、三角形 $XYZ$ の符号付き面積を $[XYZ]$ と書く。",
        "$CD=DE$ なので、$D$ を原点とし、単位円上に $C,E$ をとる。$P$ を線分 $CE$ 上にとる。$AP=AE$、$BP=BC$ より、$A,B$ をそれぞれ線分 $PE,PC$ の垂直二等分線上にとればよい。",
        "五角形の頂点を反時計回りに並べる。五角形は凸で $P$ はその内部にあるから、三角形 $BCD,ADE,ABD,ABP$ の頂点もそれぞれ反時計回りに並ぶ。したがって四つの面積は符号付き面積で計算できる。",
        "問題の等式の左辺から右辺を引いた値を $s$ とおき、Mr.ComplexBash で $s=0$ を確かめる。"
      ],
      "finish": [
        "したがって、$P$ が線分 $CE$ 上にあれば、面積の等式が成り立つ。"
      ]
    },
    "en": {
      "title": "An area identity for a point on a diagonal",
      "python": [
        "First suppose that $P$ lies on $CE$. We prove the area identity. Write $[XYZ]$ for the signed area of triangle $XYZ$.",
        "Since $CD=DE$, put $D$ at the origin and take $C,E$ on the unit circle. Choose $P$ on segment $CE$. To satisfy $AP=AE$ and $BP=BC$, take $A,B$ on the perpendicular bisectors of $PE,PC$, respectively.",
        "Label the pentagon counterclockwise. Since the pentagon is convex and $P$ lies inside it, the vertices of each of $BCD,ADE,ABD,ABP$ occur in counterclockwise order. Thus all four areas agree with their signed areas.",
        "Let $s$ be the left side of the proposed identity minus the right side. Mr.ComplexBash verifies that $s=0$."
      ],
      "finish": [
        "Thus the area identity holds whenever $P$ lies on the segment $CE$."
      ]
    },
    "linkOnly": true
  },
  "19G5reverse": {
    "url": "https://www.imo-official.org/assets/documents/problems/2019/IMO2019SL.pdf#page=10",
    "ja": {
      "title": "面積の等式から点の位置を決める",
      "python": [
        "ここでは面積の等式を仮定して、$P$ が線分 $CE$ 上にあることを示す。以下、三角形 $XYZ$ の符号付き面積を $[XYZ]$ と書く。",
        "五角形の頂点を反時計回りに並べると、面積の等式に現れる四つの三角形の頂点もすべて反時計回りに並ぶ。そこで符号付き面積を使い、左辺から右辺を引いた値を $s$ とおく。",
        "順方向では、$P$ が線分 $CE$ 上にあるとき $s=0$ になることを示した。そこで、$s$ が $[CEP]$ を因子にもつかどうか、商を計算して調べる。",
        "$D$ を原点とし、$DC=DE=1$ とする。$AP=AE$ だから、$A$ を中心とする回転で $E$ を $P$ に移せる。同様に、$BP=BC$ だから、$B$ を中心とする回転で $C$ を $P$ に移せる。この二つの回転を表す単位複素数を順に $u,v$ とすると、$$\\begin{aligned}P-A&=u(E-A),\\\\P-B&=v(C-B).\\end{aligned}$$",
        "$P$ は五角形の内点なので $E,C$ と異なり、$u,v$ はどちらも $1$ ではない。上の二式を $A,B$ について解くと、$$A=\\frac{P-uE}{1-u},\\quad B=\\frac{P-vC}{1-v}.$$",
        "$[CEP]\\ne0$ として、参考計算で $s/[CEP]$ を求める。結果の分母を因数分解すると、$$\\frac{s}{[CEP]}=\\frac{2(uE-vC)}{(C-E)(1-u)(1-v)}.$$",
        "分子に注目すると、$s=0$ で $[CEP]\\ne0$ ならば $uE=vC$ である。そこで、$[CEP]=0$ の場合も含めて、Mr.ComplexBash で $s=0$ から$$[CEP](uE-vC)=0$$が従うことを確かめる。"
      ],
      "finish": [
        "$uE=vC$ と仮定する。$A,B$ の座標を表す分数の分子が等しくなるので、$$\\frac BA=\\frac{1-u}{1-v}.$$",
        "$u/v=C/E$ の偏角は $\\angle EDC$ である。これを $2\\angle ADB$ と比べるため、偏角が $\\angle ADB$ である $B/A$ をその共役で割る。$\\bar u=1/u,\\ \\bar v=1/v$ より、$$\\begin{aligned}\\frac{B/A}{\\overline{B/A}}&=\\frac{1-u}{1-v}\\cdot\\frac{1-1/v}{1-1/u}\\\\&=\\frac uv=\\frac CE.\\end{aligned}$$",
        "両辺の偏角を $0^\\circ$ 以上 $360^\\circ$ 未満にとると、$2\\angle ADB=\\angle EDC$ となり、仮定に反する。よって $[CEP]=0$ である。五角形は凸で $P$ は内点なので、$P$ は線分 $CE$ 上にある。"
      ]
    },
    "en": {
      "title": "Locating a point from an area identity",
      "python": [
        "Assume the area identity. We prove that $P$ lies on $CE$. Write $[XYZ]$ for the signed area of triangle $XYZ$.",
        "Label the pentagon counterclockwise. The vertices of each triangle in the area identity then occur in counterclockwise order as well. Using signed areas, let $s$ be the left side of the identity minus the right side.",
        "In the forward direction we showed that $s$ vanishes when $P$ lies on segment $CE$. To see whether $[CEP]$ is a factor of $s$, we compute the quotient.",
        "Place $D$ at the origin and set $DC=DE=1$. Since $AP=AE$, a rotation about $A$ takes $E$ to $P$. Similarly, since $BP=BC$, a rotation about $B$ takes $C$ to $P$. Let $u,v$ be the unit complex numbers representing these rotations, respectively. Then$$\\begin{aligned}P-A&=u(E-A),\\\\P-B&=v(C-B).\\end{aligned}$$",
        "Since $P$ lies inside the pentagon, it is distinct from both $E$ and $C$. Thus neither $u$ nor $v$ equals $1$. Solving for $A$ and $B$ gives$$A=\\frac{P-uE}{1-u},\\quad B=\\frac{P-vC}{1-v}.$$",
        "For $[CEP]\\ne0$, the reference calculation evaluates $s/[CEP]$. Factoring the denominator gives$$\\frac{s}{[CEP]}=\\frac{2(uE-vC)}{(C-E)(1-u)(1-v)}.$$",
        "It follows that if $s=0$, then either $[CEP]=0$ or $uE=vC$. The code for the converse combines both possibilities into a single equation$$[CEP](uE-vC)=0$$and verifies it under the assumption $s=0$."
      ],
      "finish": [
        "Suppose $uE=vC$. The numerators in the formulas for $A$ and $B$ are equal, so$$\\frac BA=\\frac{1-u}{1-v}.$$",
        "The argument of $u/v=C/E$ is $\\angle EDC$. To compare it with $2\\angle ADB$, divide $B/A$, whose argument is $\\angle ADB$, by its conjugate. Using $\\bar u=1/u$ and $\\bar v=1/v$, we obtain$$\\begin{aligned}\\frac{B/A}{\\overline{B/A}}&=\\frac{1-u}{1-v}\\cdot\\frac{1-1/v}{1-1/u}\\\\&=\\frac uv=\\frac CE.\\end{aligned}$$",
        "Taking arguments in $[0^\\circ,360^\\circ)$ gives $2\\angle ADB=\\angle EDC$, contrary to the hypothesis. Thus $[CEP]=0$. Since $P$ lies inside the convex pentagon, it lies on segment $CE$."
      ]
    },
    "linkOnly": true
  },
  "19G6b": {
    "url": "https://www.imo-official.org/assets/documents/problems/2019/IMO2019SL.pdf#page=10",
    "ja": {
      "title": "接点を結ぶ直線と三つの角",
      "python": [
        "角の和を複素数の積の偏角で表すため、まず三つの角について、それぞれの回転の向きを調べる。",
        "$A,B,C$ を反時計回りに並べる。$AE=AF$、$IE=IF$ より $EF\\perp AI$ である。直角三角形 $AEI$ で、$E$ から斜辺 $AI$ に下ろした垂線の足は線分 $AI$ の内部にある。また、直線 $EF$ は $A$ と辺 $BC$ を隔てるから、$I,D$ は直線 $EF$ の同じ側にある。",
        "$Q,E,F,P$ はこの順に並び、線分 $AD$ と $PQ$ は互いの内部で交わるから、四角形 $APDQ$ は反時計回りの凸四角形である。したがって $PD$ から $PA$ へ、$QA$ から $QD$ への回転はともに反時計回りである。$I$ の位置から、$IQ$ から $IP$ への回転も反時計回りである。",
        "例えば、$(A-P)/(D-P)$ の偏角は $\\angle DPA$ である。左辺の二角を足し、右辺の角を引くには、次の積の偏角を考えればよい。",
        "$$\\frac{A-P}{D-P}\\cdot\\frac{D-Q}{A-Q}\\cdot\\frac{Q-I}{P-I}.$$",
        "Mr.ComplexBash でこの積が実数であることを確かめる。したがって、$\\angle DPA+\\angle AQD$ と $\\angle QIP$ の差は $180^\\circ$ の整数倍である。"
      ],
      "finish": [
        "左辺の角の和が $180^\\circ$ 未満であることを示せば、両辺の差は $0^\\circ$ に限られる。半直線 $PD$ と外接円との $P$ 以外の交点を $S$ とすると、$P,D,S$ はこの順に並ぶ。",
        "$\\angle PDQ$ は三角形 $DSQ$ の外角であり、$A,S$ は弦 $PQ$ の反対側にある。したがって、",
        "$$\\angle PDQ>\\angle PSQ=180^\\circ-\\angle PAQ.$$",
        "四角形 $APDQ$ の内角の和から $\\angle DPA+\\angle AQD<180^\\circ$ が従う。よって $\\angle DPA+\\angle AQD=\\angle QIP$ である。"
      ]
    },
    "en": {
      "title": "Three angles determined by the incircle",
      "python": [
        "To express the sum of angles as the argument of a product, first determine the direction of each turn.",
        "Take $A,B,C$ in counterclockwise order. Line $EF$ separates $A$ from side $BC$. Since $AE=AF$ and $IE=IF$, we have $EF\\perp AI$. In the right triangle $AEI$, the perpendicular from $E$ to the hypotenuse $AI$ meets it at an interior point. Thus $I$ and $D$ lie on the same side of $EF$, opposite $A$.",
        "The points $Q,E,F,P$ lie in that order, and segments $AD$ and $PQ$ cross in their interiors. Thus $APDQ$ is a convex quadrilateral oriented counterclockwise. Both turns from $PD$ to $PA$ and from $QA$ to $QD$ are counterclockwise. By the position of $I$, so is the turn from $IQ$ to $IP$.",
        "For instance, the argument of $(A-P)/(D-P)$ is $\\angle DPA$. To add the two angles on the left and subtract the one on the right, take the argument of the product",
        "$$\\frac{A-P}{D-P}\\cdot\\frac{D-Q}{A-Q}\\cdot\\frac{Q-I}{P-I}.$$",
        "Mr.ComplexBash verifies that this product is real. Thus $\\angle DPA+\\angle AQD$ differs from $\\angle QIP$ by a multiple of $180^\\circ$."
      ],
      "finish": [
        "It suffices to show that the sum on the left is less than $180^\\circ$, since the difference must then be zero. Let ray $PD$ meet the circumcircle again at $S$, so $P,D,S$ occur in that order.",
        "The angle $\\angle PDQ$ is an exterior angle of triangle $DSQ$, and $A,S$ lie on opposite sides of chord $PQ$. Thus",
        "$$\\angle PDQ>\\angle PSQ=180^\\circ-\\angle PAQ.$$",
        "The angle sum of quadrilateral $APDQ$ now gives $\\angle DPA+\\angle AQD<180^\\circ$. Hence $\\angle DPA+\\angle AQD=\\angle QIP$."
      ]
    },
    "linkOnly": true
  },
  "19G7": {
    "url": "https://www.imo-official.org/assets/documents/problems/2019/IMO2019SL.pdf#page=10",
    "ja": {
      "title": "二円の共通弦と外角の二等分線",
      "python": [
        "内接円 $\\omega$ を単位円とし、接点 $D,E,F$ での接線を二本ずつ交わらせて $A,B,C$ を求める。",
        "$AI$ は $\\angle BAC$ の内角の二等分線であり、$AE=AF$、$IE=IF$ より $AI\\perp EF$ である。したがって、$A$ を通り $EF$ に平行な直線 $t$ が外角の二等分線である。",
        "求める交点は $DI$ と $t$ の両方にあるはずなので、先に $X=DI\\cap t$ を求める。次に問題文のとおりに $R,P,Q$ を作図し、Mr.ComplexBash で $X$ が直線 $PQ$ 上にあることを確かめる。"
      ],
      "finish": [
        "したがって、直線 $PQ$ は $DI$ と外角の二等分線 $t$ との交点 $X$ を通る。"
      ]
    },
    "en": {
      "title": "A common chord and the external angle bisector",
      "python": [
        "Take the incircle $\\omega$ as the unit circle and recover $A,B,C$ by intersecting the tangents at $D,E,F$ in pairs.",
        "The line $AI$ bisects $\\angle BAC$ internally. Since $AE=AF$ and $IE=IF$, we have $AI\\perp EF$. Hence the line $t$ through $A$ parallel to $EF$ bisects the exterior angle at that vertex.",
        "The point we seek must lie on both $DI$ and $t$, so construct $X=DI\\cap t$ first. Then construct $R,P,Q$ as in the problem and use Mr.ComplexBash to verify that $X$ lies on $PQ$."
      ],
      "finish": [
        "Thus $PQ$ passes through the point $X$ where $DI$ meets the external angle bisector $t$ at $A$."
      ]
    },
    "linkOnly": true
  },
  "21G1": {
    "url": "https://www.imo-official.org/assets/documents/problems/2021/IMO2021SL.pdf#page=8",
    "ja": {
      "title": "平行四辺形と二つの円",
      "python": [
        "$CA=CB$ なので、$C$ を原点とし、$A,B$ を単位円上にとる。平行四辺形では $\\overrightarrow{CD}=\\overrightarrow{BA}$ だから、$D$ の複素座標は $A-B$ である。",
        "直線 $PD$ と三角形 $ACD$ の外接円の交点の一つは $D$ なので、命令「second」でもう一つの交点 $Q$ を求める。次に、直線 $PC$ と三角形 $APQ$ の外接円との $P$ 以外の交点を $R$ とする。最後に三直線 $CD,AQ,BR$ が一点で交わるかを調べる。"
      ],
      "finish": [
        "以上の計算から、三直線 $CD,AQ,BR$ は一点で交わる。"
      ]
    },
    "en": {
      "title": "A parallelogram and two circumcircles",
      "python": [
        "Since $CA=CB$, take $C$ as the origin and place $A,B$ on the unit circle. The parallelogram gives $\\overrightarrow{CD}=\\overrightarrow{BA}$, so $D$ has coordinate $A-B$.",
        "The line $PD$ already meets the circumcircle of $ACD$ at $D$. Use the “second” command to find the other intersection $Q$. The same command gives $R$, where $PC$ meets the circumcircle of $APQ$ again after $P$. Finally, check whether $CD,AQ,BR$ are concurrent."
      ],
      "finish": [
        "The calculation shows that $CD,AQ,BR$ are concurrent."
      ]
    },
    "linkOnly": true
  },
  "21G2b": {
    "url": "https://www.imo-official.org/assets/documents/problems/2021/IMO2021SL.pdf#page=8",
    "ja": {
      "title": "円に外接する四角形と周長の等式",
      "python": [
        "二つの四角形の辺のうち、$TX$ と $YZ$ だけが内接円の接線上にない。そこで、まず $TX=YZ$ を示し、次に残りの三辺の長さの和を比べよう。",
        "内接円を単位円とし、$A,B,C,D$ を反時計回りに並べる。辺 $AB,BC,CD,DA$ との接点を順に $U,V,W,H$ とする。四つの接線の交点から $A,B,C,D$ を求め、問題文に従って $X,Y,Z,T$ を作図する。",
        "例えば、ベクトル $\\overrightarrow{IW}$ を反時計回りに $90^\\circ$ 回転した $iW$ は、$C$ から $D$ に向かう単位ベクトルである。三点 $C,D,T$ はこの順に一直線上にあるから、$T-D=iW\\cdot DT$ であり、",
        "$$DT=\\operatorname{Im}\\frac{T-D}{W}.$$",
        "残りの五辺の長さも同様に表し、Mr.ComplexBash で次の二式を確かめる。",
        "$$\\begin{aligned}TX&=YZ,\\\\ AD+DT+AX&=CD+DY+CZ.\\end{aligned}$$"
      ],
      "finish": [
        "二式の左辺どうし、右辺どうしを足すと、四角形 $ADTX$ と $CDYZ$ の周の長さが等しいことが分かる。"
      ]
    },
    "en": {
      "title": "Equal perimeters from a tangential quadrilateral",
      "python": [
        "Of the eight sides of the two quadrilaterals, only $TX$ and $YZ$ do not lie on tangents to the incircle. We will show that $TX=YZ$ and that the other three sides of each quadrilateral have the same total length.",
        "Take the incircle as the unit circle and label $A,B,C,D$ counterclockwise. Let $U,V,W,H$ be the points of tangency on $AB,BC,CD,DA$, respectively. Intersect the four tangents to obtain $A,B,C,D$, then construct $X,Y,Z,T$ as in the problem.",
        "For instance, rotating $\\overrightarrow{IW}$ counterclockwise through $90^\\circ$ gives the unit vector $iW$ from $C$ toward $D$. Since $C,D,T$ are collinear in that order, we have $T-D=iW\\cdot DT$ and hence",
        "$$DT=\\operatorname{Im}\\frac{T-D}{W}.$$",
        "Express the other five lengths in the same way. Mr.ComplexBash verifies the two equalities",
        "$$\\begin{aligned}TX&=YZ,\\\\ AD+DT+AX&=CD+DY+CZ.\\end{aligned}$$"
      ],
      "finish": [
        "Adding the two equalities shows that $ADTX$ and $CDYZ$ have the same perimeter."
      ]
    },
    "linkOnly": true
  },
  "21G4": {
    "url": "https://www.imo-official.org/assets/documents/problems/2021/IMO2021SL.pdf#page=8",
    "ja": {
      "title": "接線上の二点と三直線の交点",
      "python": [
        "$\\Omega$ を単位円とする。$D$ における接線と直線 $BA,BC$ との交点をそれぞれ $E,F$ とする。$E$ を通り $CD$ に平行な直線と、$F$ を通り $AD$ に平行な直線の交点が $T$ である。",
        "$TD=TK$ より、$T$ から直線 $DF$ に下ろした垂線の足 $H$ は線分 $DK$ の中点である。そこで $H$ に関して $D$ と点対称な点を $K$ とする。",
        "$D$ と $T$ は直線 $AC$ の両側にあるので、直線 $DT$ と $AC$ は交わる。Mr.ComplexBash で、直線 $BK$ もその交点を通ることを確かめる。"
      ],
      "finish": [
        "よって直線 $AC,DT,BK$ は一点で交わる。"
      ]
    },
    "en": {
      "title": "Two points on a tangent and three concurrent lines",
      "python": [
        "Take $\\Omega$ as the unit circle. Intersect the tangent at $D$ with $BA$ and $BC$ to obtain $E$ and $F$, respectively. The parallel to $CD$ through $E$ and the parallel to $AD$ through $F$ meet at $T$.",
        "Since $TD=TK$, the point $T$ lies on the perpendicular bisector of $DK$. Drop the perpendicular from $T$ to $DF$ and call its foot $H$. Reflect $D$ about the midpoint $H$ to obtain $K$.",
        "Since $D$ and $T$ lie on opposite sides of $AC$, the lines $DT$ and $AC$ meet. Mr.ComplexBash verifies that $BK$ passes through their intersection."
      ],
      "finish": [
        "Hence the lines $AC,DT,BK$ are concurrent."
      ]
    },
    "linkOnly": true
  },
  "21G5": {
    "url": "https://www.imo-official.org/assets/documents/problems/2021/IMO2021SL.pdf#page=8",
    "ja": {
      "title": "対角線に接する二円の中心と外心",
      "python": [
        "四角形 $ABCD$ の外接円を単位円とし、問題文のとおりに $B_1,D_1$ を作図する。",
        "接点 $D_1$ を通る半径は $AC$ に垂直で、$O_BB=O_BD_1$ である。したがって、$D_1$ を通る $AC$ の垂線と線分 $BD_1$ の垂直二等分線の交点が $O_B$ である。$D,B_1$ からも同様に $O_D$ を求める。",
        "零でない二つのベクトル $u,v$ が平行であることは、$u\\overline v$ が実数であることと同値である。そこで、$BD_1\\parallel DB_1$ を",
        "$$\\operatorname{Im}\\bigl((D_1-B)\\overline{(B_1-D)}\\bigr)=0$$",
        "と表して仮定する。三点 $O_B,O,O_D$ の共線性も同様に表し、Mr.ComplexBash で次の式を確かめる。",
        "$$\\operatorname{Im}\\bigl((O_B-O)\\overline{(O_D-O)}\\bigr)=0.$$"
      ],
      "finish": [
        "したがって、直線 $O_BO_D$ は外心 $O$ を通る。"
      ]
    },
    "en": {
      "title": "Two circles tangent to a diagonal",
      "python": [
        "Take the circumcircle of $ABCD$ as the unit circle and construct $B_1,D_1$ as in the problem.",
        "The radius $O_BD_1$ is perpendicular to the tangent $AC$. Also, $O_BB=O_BD_1$, so $O_B$ lies on the perpendicular bisector of $BD_1$. Intersect this bisector with the perpendicular to $AC$ through $D_1$ to obtain $O_B$. Repeat the construction with $D,B_1$ to obtain $O_D$.",
        "Two nonzero vectors $u,v$ are parallel exactly when $u\\overline v$ is real. Thus we enter the hypothesis $BD_1\\parallel DB_1$ as",
        "$$\\operatorname{Im}\\bigl((D_1-B)\\overline{(B_1-D)}\\bigr)=0.$$",
        "Using the same criterion for the collinearity of $O_B,O,O_D$, we ask Mr.ComplexBash to verify",
        "$$\\operatorname{Im}\\bigl((O_B-O)\\overline{(O_D-O)}\\bigr)=0.$$"
      ],
      "finish": [
        "Thus the line $O_BO_D$ passes through the circumcenter $O$."
      ]
    },
    "linkOnly": true
  },
  "21G7": {
    "url": "https://www.imo-official.org/assets/documents/problems/2021/IMO2021SL.pdf#page=9",
    "ja": {
      "title": "角の二等分線と二つの外心",
      "python": [
        "$A,B,C$ を反時計回りに並べ、$\\angle BAC$ の二等分線上に $D$ をとる。半直線 $DE$ は、半直線 $DA$ を時計回りに $\\angle DCB$ だけ回転させたものである。",
        "半直線 $CB$ から $CD$ への回転も向きと角度が同じだから、$A-D$ に $(D-C)/(B-C)$ を掛けたベクトルは $D$ から $E$ に向かう。そこで",
        "$$U=D+(A-D)\\frac{D-C}{B-C}$$",
        "とおき、$E=DU\\cap AC$ とする。同様に、半直線 $BC$ から $BD$ への回転を使い、",
        "$$V=D+(A-D)\\frac{D-B}{C-B}$$",
        "とおいて $F=DV\\cap AB$ とする。",
        "$BX=CX$ より、直線 $AC$ と線分 $BC$ の垂直二等分線の交点が $X$ である。外心 $O_1,O_2$ を求め、$BC$ と $EF$ が交われば $O_1O_2$ もその交点を通ることを Mr.ComplexBash で確かめる。"
      ],
      "finish": [
        "$BC$ と $EF$ が平行でないことを示そう。$K=AD\\cap BC$ とすると、角の二等分線の定理より $BK/CK=AB/AC>1$。$A,K$ はともに $BC$ の垂直二等分線の $C$ 側にあるので、線分 $AK$ 上の $D$ も $BD>CD$ を満たす。よって",
        "$$\\angle ADE=\\angle DCB>\\angle DBC=\\angle ADF.$$",
        "$F$ を直線 $AD$ に関して対称移動した点を $F'$ とする。$F'$ は半直線 $AC$ 上にあり、$\\angle ADF'<\\angle ADE$ だから $A$ と $E$ の間にある。よって $AF=AF'<AE$ である。",
        "もし $EF\\parallel BC$ なら、相似より $AF/AE=AB/AC>1$ となり矛盾する。したがって $BC$ と $EF$ は交わり、先の計算から $O_1O_2$ もその交点を通る。"
      ]
    },
    "en": {
      "title": "An angle bisector and two circumcenters",
      "python": [
        "Label $A,B,C$ counterclockwise and take $D$ on the bisector of $\\angle BAC$. To get the ray $DE$, rotate the ray $DA$ clockwise through $\\angle DCB$.",
        "This is the rotation from $CB$ to $CD$. Multiplying $A-D$ by $(D-C)/(B-C)$ applies that rotation and a scaling, so the resulting vector points along $DE$. Set",
        "$$U=D+(A-D)\\frac{D-C}{B-C}$$",
        "and take $E=DU\\cap AC$. Likewise, use the rotation from $BC$ to $BD$ to define",
        "$$V=D+(A-D)\\frac{D-B}{C-B}$$",
        "and set $F=DV\\cap AB$.",
        "Since $BX=CX$, intersect $AC$ with the perpendicular bisector of $BC$ to obtain $X$. Construct the circumcenters $O_1,O_2$. Mr.ComplexBash verifies that if $BC$ and $EF$ meet, their intersection lies on $O_1O_2$."
      ],
      "finish": [
        "It remains to rule out $EF\\parallel BC$. Let $K=AD\\cap BC$. The angle bisector theorem gives $BK/CK=AB/AC>1$. Thus $A$ and $K$ lie on the same side of the perpendicular bisector of $BC$ as $C$. The same holds for $D$ because it lies on segment $AK$. Hence $BD>CD$ and",
        "$$\\angle ADE=\\angle DCB>\\angle DBC=\\angle ADF.$$",
        "Reflect $F$ across $AD$ to obtain $F'$ on the ray $AC$. Since $\\angle ADF'<\\angle ADE$, the point $F'$ lies between $A$ and $E$. Thus $AF=AF'<AE$.",
        "If $EF\\parallel BC$, similarity gives $AF/AE=AB/AC>1$, a contradiction. Hence $BC$ and $EF$ meet, and the calculation shows that $O_1O_2$ passes through their intersection."
      ]
    },
    "linkOnly": true
  },
  "21G8c": {
    "url": "https://www.imo-official.org/assets/documents/problems/2021/IMO2021SL.pdf#page=9",
    "ja": {
      "title": "傍接円の接線に下ろした垂線",
      "python": [
        "傍接円 $\\Omega_A$ を単位円とし、中心を $I_A$、辺 $BC$ との接点を $D=1$ とする。直線 $AB,AC$ との接点をそれぞれ $U,V$ とすれば、$U,V,D$ における接線から三角形 $ABC$ が得られる。",
        "外接円 $\\omega$ の中心を $O$ とする。単位円上に $X$ をとり、$X$ が $\\omega$ 上にもあるという条件を",
        "$$|X-O|^2=|A-O|^2$$",
        "と表して仮定する。直線 $OI_A$ は二円の共通弦 $XY$ の垂直二等分線だから、$OI_A$ に関して $X$ と対称な点が $Y$ である。",
        "問題文のとおりに $P,Q,R$ を作図し、$\\overrightarrow{AR}$ と $\\overrightarrow{BC}$ の内積が $0$ であることを Mr.ComplexBash で確かめる。",
        "$$\\operatorname{Re}\\bigl((R-A)\\overline{(C-B)}\\bigr)=0.$$"
      ],
      "finish": [
        "したがって、$AR\\perp BC$ である。"
      ]
    },
    "en": {
      "title": "Perpendiculars to the tangents of an excircle",
      "python": [
        "Take the excircle $\\Omega_A$ as the unit circle with center $I_A$ and put its point of tangency with $BC$ at $D=1$. Let it touch the lines $AB$ and $AC$ at $U$ and $V$, respectively. The tangents at $U,V,D$ form triangle $ABC$.",
        "Let $O$ be the center of the circumcircle $\\omega$. Choose $X$ on the unit circle. To require that $X$ also lie on $\\omega$, assume",
        "$$|X-O|^2=|A-O|^2.$$",
        "The line $OI_A$ is the perpendicular bisector of the common chord $XY$, so reflecting $X$ across $OI_A$ gives $Y$.",
        "Construct $P,Q,R$ as in the problem. To prove $AR\\perp BC$, use Mr.ComplexBash to verify that the dot product of $\\overrightarrow{AR}$ and $\\overrightarrow{BC}$ is zero.",
        "$$\\operatorname{Re}\\bigl((R-A)\\overline{(C-B)}\\bigr)=0.$$"
      ],
      "finish": [
        "Hence $AR\\perp BC$."
      ]
    },
    "linkOnly": true
  },
  "23G1": {
    "url": "https://www.imo-official.org/assets/documents/problems/2023/IMO2023SL.pdf#page=9",
    "ja": {
      "title": "五角形の二つの外心",
      "python": [
        "三角形 $ABE$ の外接円を単位円とし、中心 $M$ に関して $E$ と対称な点を $F$ とする。$M$ は $CD$ の中点でもあるので、$M$ を中心に $180^\\circ$ 回転すると、直線 $ED$ は直線 $FC$ に移る。",
        "$ED\\perp AE$ だから $FC\\perp AE$ である。また $BC\\perp AB$ だから、$F$ と $B$ からそれぞれ $AE$ と $AB$ に下ろした垂線の交点が $C$ となる。$D=-C$ として三角形 $ACD$ の外心 $O$ を求め、$BE$ の中点 $N$ が直線 $AO$ 上にあることを Mr.ComplexBash で確かめる。"
      ],
      "finish": [
        "したがって、直線 $AO$ は線分 $BE$ の中点 $N$ を通る。"
      ]
    },
    "en": {
      "title": "Two circumcenters in a pentagon",
      "python": [
        "Take the circumcircle of $ABE$ as the unit circle and reflect $E$ in its center $M$ to obtain $F$. Since $M$ is also the midpoint of $CD$, a half-turn about $M$ sends the line $ED$ to $FC$.",
        "Thus $FC\\perp AE$. Also $BC\\perp AB$, so we can construct $C$ by intersecting the perpendicular to $AE$ through $F$ with the perpendicular to $AB$ through $B$. Set $D=-C$ and find the circumcenter $O$ of $ACD$. Mr.ComplexBash verifies that the midpoint $N$ of $BE$ lies on $AO$."
      ],
      "finish": [
        "Thus $AO$ passes through the midpoint $N$ of $BE$."
      ]
    },
    "linkOnly": true
  },
  "23G2b": {
    "url": "https://www.imo-official.org/assets/documents/problems/2023/IMO2023SL.pdf#page=9",
    "ja": {
      "title": "二本の垂線の交点と外接円",
      "python": [
        "$CP=CB$ だから、$B$ を $C$ のまわりに $\\angle BCA$ だけ回して半直線 $CA$ に移せば $P$ が得られる。回転を複素数の積で表そう。",
        "$\\omega$ を単位円とし、$C$ を含まない弧 $AB$ が $B$ から $A$ へ反時計回りになるように図をとる。$\\theta=\\angle BCA$ とすると、この弧の中心角は $2\\theta$ である。弧の中点を $T$ とすれば $A/T=e^{i\\theta}$ なので、$$P=C+\\frac AT(B-C).$$",
        "弧の中点 $T$ は $AB$ に垂直な単位ベクトルを表す。直線 $AB$ に関して $P$ と $T$ は反対側にあるので、半直線 $SP$ の向きは $-T$ である。よって $P$ から同じ向きに距離 $1$ だけ進めば、$Q=P-T$ を得る。",
        "コードでは $A=X^2,\\ B=Y^2,\\ C=Z^2$ とおく。$T^2=AB$ だから、平方根の符号を $XY=T$ となるように選べば、$A/T=X/Y$ となる。",
        "$D,E$ を問題文のとおりに作図し、Mr.ComplexBash で $E$ が単位円上にあることを確かめる。"
      ],
      "finish": [
        "したがって、点 $E$ は外接円 $\\omega$ 上にある。"
      ]
    },
    "en": {
      "title": "Two perpendiculars meeting on the circumcircle",
      "python": [
        "Since $CP=CB$, we obtain $P$ by rotating $B$ about $C$ through $\\angle BCA$ onto the ray $CA$. We want to express this rotation by complex multiplication.",
        "Take $\\omega$ as the unit circle and orient the figure so that the arc $AB$ avoiding $C$ runs counterclockwise from $B$ to $A$. Put $\\theta=\\angle BCA$. The arc subtends an angle of $2\\theta$ at the center. Its midpoint $T$ satisfies $A/T=e^{i\\theta}$, so$$P=C+\\frac AT(B-C).$$",
        "The arc midpoint $T$ represents a unit vector perpendicular to $AB$. Since $P$ and $T$ lie on opposite sides of $AB$, the unit vector along the ray $SP$ is $-T$. Moving one more unit from $P$ along that ray gives $Q=P-T$.",
        "The code writes $A=X^2,\\ B=Y^2,\\ C=Z^2$. Since $T^2=AB$, we can choose the signs of the square roots so that $XY=T$. Then $A/T=X/Y$.",
        "Construct $D,E$ as in the problem. Mr.ComplexBash verifies that $E$ lies on the unit circle."
      ],
      "finish": [
        "Thus $E$ lies on the circumcircle $\\omega$."
      ]
    },
    "linkOnly": true
  },
  "23G3": {
    "url": "https://www.imo-official.org/assets/documents/problems/2023/IMO2023SL.pdf#page=9",
    "ja": {
      "title": "二つの角の条件から点 $P$ を求める",
      "python": [
        "直線 $DP,CP$ の向きを決めるため、$x=\\angle ADP=\\angle PCB$ を求める。$\\alpha=\\angle ADB=\\angle CPD$ とおく。",
        "三角形 $PCD$ の $D,C$ における内角はそれぞれ $\\angle ADC-x,\\angle BCD-x$ である。内角の和と $\\angle BCD=180^\\circ-\\angle BAD$ より、$$2x=\\angle ADC-\\angle BAD+\\alpha.$$",
        "円周角の定理から $\\angle ADC=\\alpha+\\angle BAC$ である。また、$M$ は弧 $CD$ の中点なので $\\angle BAD=\\angle BAC+2\\angle CAM$ である。代入すると $x=\\alpha-\\angle CAM$ となる。",
        "$A,B,C,D$ を反時計回りに並べ、偏角が $x$ の複素数を二つの角の差から作る。$$t=\\frac{B-D}{A-D}\\cdot\\frac{C-A}{M-A}.$$一つ目の因子の偏角は $\\alpha$、二つ目の因子の偏角は $-\\angle CAM$ である。",
        "半直線 $DA$ を反時計回りに $x$ だけ回すと $DP$ に、半直線 $CB$ を時計回りに $x$ だけ回すと $CP$ に重なる。そこで $U=D+t(A-D)$、$V=C+(B-C)/t$ とし、$P=DU\\cap CV$ とする。",
        "$AD\\parallel BC$ ならば $\\angle BAD=180^\\circ-\\angle ABC=\\angle ADC$ となり、仮定に反する。そこで Mr.ComplexBash で直線 $PM$ が $AD$ と $BC$ の交点を通ることを確かめる。"
      ],
      "finish": [
        "したがって、三直線 $AD,PM,BC$ は一点で交わる。"
      ]
    },
    "en": {
      "title": "Locating $P$ from the two angle conditions",
      "python": [
        "To determine the directions of $DP$ and $CP$, we first find $x=\\angle ADP=\\angle PCB$. Write $\\alpha=\\angle ADB=\\angle CPD$.",
        "The angles of triangle $PCD$ at $D,C$ are $\\angle ADC-x$ and $\\angle BCD-x$, respectively. Using the angle sum and $\\angle BCD=180^\\circ-\\angle BAD$ gives$$2x=\\angle ADC-\\angle BAD+\\alpha.$$",
        "By the inscribed angle theorem, $\\angle ADC=\\alpha+\\angle BAC$. Since $M$ bisects the arc $CD$, we also have $\\angle BAD=\\angle BAC+2\\angle CAM$. Substitution gives $x=\\alpha-\\angle CAM$.",
        "Take $A,B,C,D$ in counterclockwise order. To obtain a complex number of argument $x$, set$$t=\\frac{B-D}{A-D}\\cdot\\frac{C-A}{M-A}.$$The first factor has argument $\\alpha$ and the second has argument $-\\angle CAM$.",
        "Rotating the ray $DA$ counterclockwise by $x$ gives $DP$, and rotating $CB$ clockwise by $x$ gives $CP$. Thus we set $U=D+t(A-D)$ and $V=C+(B-C)/t$ and take $P=DU\\cap CV$.",
        "If $AD$ and $BC$ were parallel, then $\\angle BAD=180^\\circ-\\angle ABC=\\angle ADC$, contrary to the hypothesis. Mr.ComplexBash verifies that $PM$ passes through the intersection of $AD$ and $BC$."
      ],
      "finish": [
        "Thus $AD,PM,BC$ are concurrent."
      ]
    },
    "linkOnly": true
  },
  "23G4": {
    "url": "https://www.imo-official.org/assets/documents/problems/2023/IMO2023SL.pdf#page=9",
    "ja": {
      "title": "接線と内角の二等分線",
      "python": [
        "接線が通るべき点を先に求める。$A$ を含まない弧 $BC$ の中点を $M$ とすると、$AM$ は $\\angle BAC$ の内角の二等分線である。そこで $X=AM\\cap BS$ とおく。",
        "$\\Omega$ を単位円とすれば、$S$ は $M$ の対蹠点なので $S=-M$ である。$D,E,L,P$ を順に作図し、Mr.ComplexBash で $X$ が $\\omega$ の $P$ における接線上にあることを確かめる。"
      ],
      "finish": [
        "したがって、$\\omega$ の $P$ における接線と直線 $BS$ は、$\\angle BAC$ の内角の二等分線上の点 $X$ で交わる。"
      ]
    },
    "en": {
      "title": "A tangent and an internal angle bisector",
      "python": [
        "First locate the point through which the tangent should pass. Let $M$ be the midpoint of the arc $BC$ that avoids $A$. Then $AM$ bisects $\\angle BAC$ internally, so we take $X=AM\\cap BS$.",
        "With $\\Omega$ as the unit circle, we have $S=-M$ since $S$ is the antipode of $M$. Construct $D,E,L,P$ in turn. Mr.ComplexBash verifies that $X$ lies on the tangent to $\\omega$ at $P$."
      ],
      "finish": [
        "Thus the tangent to $\\omega$ at $P$ meets $BS$ at $X$ on the internal bisector of $\\angle BAC$."
      ]
    },
    "linkOnly": true
  },
  "23G5": {
    "url": "https://www.imo-official.org/assets/documents/problems/2023/IMO2023SL.pdf#page=9",
    "ja": {
      "title": "二円と直線 $AO$ の共通点",
      "python": [
        "二円 $(BXD),(CYE)$ の共通点は根軸 $t$ 上にある。そこで $AO$ と $t$ の交点を $P$ とし、$P$ が両方の円周上にあることを Mr.ComplexBash で確かめる。",
        "鋭角三角形なので $O$ は三角形の内部にあり、$X,Y$ は辺 $AB,AC$ の内部にある。また、$BD\\perp AC$ であり、鋭角三角形なので直線 $BD$ は $AB$ と一致しない。よって 三点 $B,X,D$ は一直線上にない。$C,Y,E$ も同様である。"
      ],
      "finish": [
        "直線 $AO$ と根軸 $t$ が一点で交わるときは、先の計算から、交点 $P$ が求める共通点だと分かる。",
        "次に、$AO$ と $t$ が平行または一致する場合を考える。二円の中心をそれぞれ $U,V$ とすると $UV\\perp AO$ である。これから $AB=AC$ を示す。",
        "$O,U$ はともに弦 $BD$ の垂直二等分線上にあるので $OU\\parallel AC$。また、$O,U$ を直線 $AB$ に正射影すると、それぞれ $AB,BX$ の中点に移る。よって $OU\\cos\\angle BAC=AX/2$ である。同様に $OV\\parallel AB$ かつ $OV\\cos\\angle BAC=AY/2$ だから、$$\\frac{OU}{OV}=\\frac{AX}{AY}.$$",
        "一方、$UV\\perp AO$ なので、$OU,OV$ を $AO$ に正射影した長さは等しい。外接円の半径を $R$ とすると、$AC$ を $AO$ に正射影した長さは $AC^2/(2R)$ だから、$$OU\\cdot\\frac{AC}{2R}=OV\\cdot\\frac{AB}{2R}.$$したがって $AX/AY=AB/AC$、すなわち $XY\\parallel BC$ である。",
        "台形 $BCYX$ の対角線の交点 $O$ は、二つの底辺の中点を結ぶ直線上にある。相似よりこの直線は $A$ も通る。よって $AO$ は $BC$ の垂直二等分線であり、$AB=AC$ となる。",
        "したがって二円は $AO$ に関して対称で、根軸 $t$ は $AO$ と一致する。平行で交わらない場合は起こらない。",
        "最後に、$AO$ と $t$ が一致するときの共通点を確認する。三角形 $ABC$ の垂心は対称軸 $AO$ 上にあり、鋭角三角形なので弦 $BD$ の内部にある。よって $AO$ は円 $(BXD)$ と交わり、対称性からその交点は円 $(CYE)$ 上にもある。"
      ]
    },
    "en": {
      "title": "A common point of two circles and the line $AO$",
      "python": [
        "Any common point of $(BXD)$ and $(CYE)$ lies on their radical axis $t$. Let $P$ be the intersection of $AO$ and $t$. Use Mr.ComplexBash to check that $P$ lies on both circles.",
        "Since $ABC$ is acute, $O$ lies inside the triangle, so $X,Y$ lie in the interiors of the segments $AB,AC$, respectively. Since $BD\\perp AC$ and the triangle is acute, the lines $BD$ and $AB$ are distinct. Hence $B,X,D$ are not collinear, and likewise for $C,Y,E$."
      ],
      "finish": [
        "If $AO$ and $t$ meet in a unique point, the calculation shows that their intersection $P$ is the required common point.",
        "It remains to consider two cases. The lines may coincide, or they may be parallel and distinct. In either case the centers $U,V$ of the two circles satisfy $UV\\perp AO$. We will show that $AB=AC$.",
        "Both $O$ and $U$ lie on the perpendicular bisector of $BD$, so $OU\\parallel AC$. Their projections onto $AB$ are the midpoints of $AB$ and $BX$, respectively. Thus $OU\\cos\\angle BAC=AX/2$. Similarly $OV\\parallel AB$ and $OV\\cos\\angle BAC=AY/2$, giving$$\\frac{OU}{OV}=\\frac{AX}{AY}.$$",
        "Since $UV\\perp AO$, the projections of $OU$ and $OV$ onto $AO$ have equal lengths. If $R$ is the circumradius, the projection of $AC$ onto $AO$ has length $AC^2/(2R)$. Thus$$OU\\cdot\\frac{AC}{2R}=OV\\cdot\\frac{AB}{2R}.$$Hence $AX/AY=AB/AC$, so $XY\\parallel BC$.",
        "The diagonals of trapezoid $BCYX$ meet at $O$ on the line joining the midpoints of its bases. By similarity this line also passes through $A$. Thus $AO$ is the perpendicular bisector of $BC$, and $AB=AC$.",
        "The circles are mirror images across $AO$, so $t$ coincides with $AO$. The two lines cannot be distinct and parallel.",
        "It remains to find a common point when the lines coincide. The orthocenter lies on the symmetry axis $AO$ and, since $ABC$ is acute, in the interior of chord $BD$. Thus $AO$ meets $(BXD)$, and each intersection lies on $(CYE)$ by symmetry."
      ]
    },
    "linkOnly": true
  },
  "23G6": {
    "url": "https://www.imo-official.org/assets/documents/problems/2023/IMO2023SL.pdf#page=9",
    "ja": {
      "title": "接点の対称点と二つの角",
      "python": [
        "まず $\\Gamma$ の中心 $U$ を求める。$\\omega$ を単位円とし、$A$ を含まない弧 $BC$ の中点を $S$ とする。$\\Gamma$ の半径を $s$ とすれば、$\\Gamma$ は $\\omega$ に $A$ で内接するから $U=(1-s)A$ である。",
        "$s$ を求めるには $U$ と直線 $BC$ の距離を使う。$S$ は $BC$ に垂直な単位ベクトルなので、$S$ 方向への $A,B$ の射影を$$h=\\operatorname{Re}(A/S),\\quad k=\\operatorname{Re}(B/S)$$とおくと、直線 $BC$ 上の点の射影はすべて $k$ である。直線 $BC$ に関して $U$ と $A$ は同じ側にあるので、$$k-(1-s)h=s,\\qquad U=\\frac{1-k}{1-h}A.$$",
        "$U$ から $BC$ に下ろした垂線の足を $D$ とし、あとは問題文に従って $X$ を作図する。",
        "半直線 $XB$ から $XP$ への有向角と、$XC$ から $XQ$ への有向角を考える。この二つの角の和を偏角にもつ積$$Z=\\frac{P-X}{B-X}\\cdot\\frac{Q-X}{C-X}$$を「calculate」で求める。$Z$ が正の実数なら、二つの有向角の和は $360^\\circ$ の整数倍である。"
      ],
      "finish": [
        "計算結果の分子と分母を因数分解する。$s_A^2=A,\\ s_B^2=B,\\ s_C^2=C$ で、この順序では弧の中点 $S$ は $s_Bs_C$ だから、$$Z=\\frac{(A-B)(A-C)}{(A-S)^2}=\\frac{B-A}{S-A}\\cdot\\frac{C-A}{S-A}.$$",
        "$AS$ は $\\angle BAC$ の内角の二等分線である。したがって $AS$ から $AB$ と $AC$ へ回す角は大きさが等しく向きが逆なので、二つの因子の偏角は打ち消し合う。よって $Z$ は正の実数であり、$\\angle BXP=\\angle CXQ$ が従う。"
      ]
    },
    "en": {
      "title": "A reflected point of tangency and two equal angles",
      "python": [
        "First find the center $U$ of $\\Gamma$. Take $\\omega$ as the unit circle and let $S$ be the midpoint of the arc $BC$ avoiding $A$. If $s$ is the radius of $\\Gamma$, internal tangency at $A$ gives $U=(1-s)A$.",
        "To determine $s$, use the distance from $U$ to $BC$. The unit vector $S$ is perpendicular to $BC$. Write the projections of $A,B$ in the direction of $S$ as$$h=\\operatorname{Re}(A/S),\\quad k=\\operatorname{Re}(B/S).$$Every point of $BC$ has projection $k$. Since $U$ and $A$ lie on the same side of $BC$,$$k-(1-s)h=s,\\qquad U=\\frac{1-k}{1-h}A.$$",
        "Project $U$ onto $BC$ to get $D$. Now follow the construction in the problem to obtain $X$.",
        "Consider the directed angles from $XB$ to $XP$ and from $XC$ to $XQ$. Use the “calculate” command to find$$Z=\\frac{P-X}{B-X}\\cdot\\frac{Q-X}{C-X}.$$The argument of $Z$ is the sum of the two angles. If $Z$ is a positive real number, that sum is a multiple of $360^\\circ$."
      ],
      "finish": [
        "Factor the numerator and denominator of the result. We have $s_A^2=A,\\ s_B^2=B,\\ s_C^2=C$, and for this cyclic order the arc midpoint is $S=s_Bs_C$. Thus$$Z=\\frac{(A-B)(A-C)}{(A-S)^2}=\\frac{B-A}{S-A}\\cdot\\frac{C-A}{S-A}.$$",
        "Since $AS$ bisects $\\angle BAC$ internally, the turns from $AS$ to $AB$ and to $AC$ are equal in magnitude and opposite in direction. The arguments of the two factors cancel, so $Z$ is positive. It follows that $\\angle BXP=\\angle CXQ$."
      ]
    },
    "linkOnly": true
  },
  "23G7": {
    "url": "https://www.imo-official.org/assets/documents/problems/2023/IMO2023SL.pdf#page=10",
    "ja": {
      "title": "六つの対称点から得られる三角形",
      "python": [
        "問題文の順に対称点を作図し、直線 $\\ell_a,\\ell_b,\\ell_c$ をそれぞれ $XY,UV,WZ$ と書く。三角形 $T$ の頂点を $P=UV\\cap WZ$、$Q=WZ\\cap XY$、$R=XY\\cap UV$ とする。",
        "三角形 $PQR$ の垂心 $I$ と外心 $J$ を求め、Mr.ComplexBash で三点 $I,J,H$ が一直線上にあることを確かめる。"
      ],
      "finish": [
        "したがって、三角形 $T$ の垂心 $I$、外心 $J$、三角形 $ABC$ の垂心 $H$ は一直線上にある。"
      ]
    },
    "en": {
      "title": "A triangle determined by six reflections",
      "python": [
        "Construct the reflected points in the order given, writing $XY,UV,WZ$ for $\\ell_a,\\ell_b,\\ell_c$, respectively. The vertices of $T$ are $P=UV\\cap WZ$, $Q=WZ\\cap XY$ and $R=XY\\cap UV$.",
        "Find the orthocenter $I$ and circumcenter $J$ of $PQR$. Mr.ComplexBash verifies that $I,J,H$ are collinear."
      ],
      "finish": [
        "Thus the orthocenter $I$ and circumcenter $J$ of $T$ are collinear with the orthocenter $H$ of $ABC$."
      ]
    },
    "linkOnly": true
  },
  "23G8c": {
    "url": "https://www.imo-official.org/assets/documents/problems/2023/IMO2023SL.pdf#page=10",
    "ja": {
      "title": "三円の共通点と方べき",
      "python": [
        "三円を順に $\\omega_A,\\omega_B,\\omega_C$ とする。二円の交点が残りの円上にもあることを示すには、その円に対する方べきが $0$ になることを示せばよい。",
        "三角形 $ABC$ の外接円を中心 $O$ の単位円とし、$A=1$ とする。$A$ を $O$ のまわりに $120^\\circ$ ずつ回転して $B,C$ をとる。",
        "$A_1,B_1,C_1$ から辺 $BC,CA,AB$ までの距離をそれぞれ $a/2,b/2,c/2$ とする。$A_1$ は $BC$ の垂直二等分線上にあり、$BC$ の中点の座標は $-1/2$ である。$B_1,C_1$ についても同様に考えると、$$\\begin{aligned}A_1&=(a-1)/2,\\\\B_1&=B(b-1)/2,\\\\C_1&=C(c-1)/2.\\end{aligned}$$",
        "二等辺三角形 $BA_1C,CB_1A,AC_1B$ の底角を順に $\\alpha,\\beta,\\gamma$ とすると、頂角の和が $480^\\circ$ なので $\\alpha+\\beta+\\gamma=30^\\circ$ である。$BC=\\sqrt3$ だから $a=\\sqrt3\\tan\\alpha$ であり、$b,c$ も同様である。よって $0<a,b,c<1$ で、正接の加法定理より$$c=\\frac{ab-3+3(a+b)}{ab-3-a-b}.$$",
        "$a=b$ なら直線 $CC_1$ に関する対称移動で $A_1,B_1$ が入れ替わり、$C_1A_1=C_1B_1$ となって仮定に反する。よって $a,b,c$ はすべて異なる。",
        "任意の点 $P$ の三円に対する方べきを順に $x,y,z$ とする。例えば $\\omega_A$ の中心を $O_A$ とすると $x=PO_A^2-AO_A^2$ である。$z-x$ が $y-x$ の定数倍なら、$x=y=0$ から $z=0$ が従う。",
        "比例定数を求めるために $P=O$ とする。$O$ は弦 $AA_1,BB_1,CC_1$ のいずれの内部にもあるので $x=-OA\\cdot OA_1=(a-1)/2$ である。同様に $y=(b-1)/2,\\ z=(c-1)/2$ だから、$y-x$ と $z-x$ の比は $(b-a):(c-a)$ となる。",
        "そこで三円を作図し、任意の $P$ について次の等式を Mr.ComplexBash で確かめる。$$(b-a)(z-x)=(c-a)(y-x).$$"
      ],
      "finish": [
        "異なる二点で交わる二円があることを示す。もしなければ、三円とも内部に $O$ を含むので、どの二つの円板を選んでも一方が他方を含む。",
        "最大の円板は $A,B,C$ を含むから、三角形 $ABC$ の内点 $A_1,B_1,C_1$ はすべて円板の内部にある。しかし三点の一つは円周上にあるので矛盾する。",
        "必要なら記号を巡回的に入れ替えて、$\\omega_A,\\omega_B$ の二つの交点を考える。どちらも $x=y=0$ なので $(b-a)z=0$ となる。$a\\ne b$ より $z=0$ であり、両方の交点が $\\omega_C$ 上にある。"
      ]
    },
    "en": {
      "title": "Common points of three circles and powers of a point",
      "python": [
        "Call the three circles $\\omega_A,\\omega_B,\\omega_C$. We will show that every intersection of two circles has zero power with respect to the third.",
        "Take the circumcircle of $ABC$ as the unit circle with center $O$ and set $A=1$. Rotate $A$ about $O$ through successive angles of $120^\\circ$ to get $B,C$.",
        "Let $a/2,b/2,c/2$ be the distances from $A_1,B_1,C_1$ to $BC,CA,AB$, respectively. The point $A_1$ lies on the perpendicular bisector of $BC$, whose midpoint has coordinate $-1/2$. Applying the same argument at $B_1,C_1$ gives$$\\begin{aligned}A_1&=(a-1)/2,\\\\B_1&=B(b-1)/2,\\\\C_1&=C(c-1)/2.\\end{aligned}$$",
        "Let $\\alpha,\\beta,\\gamma$ be the base angles of the isosceles triangles $BA_1C,CB_1A,AC_1B$, respectively. Their vertex angles sum to $480^\\circ$, so $\\alpha+\\beta+\\gamma=30^\\circ$. Since $BC=\\sqrt3$, we have $a=\\sqrt3\\tan\\alpha$, and similarly for $b,c$. Thus $0<a,b,c<1$, and the tangent addition formula gives$$c=\\frac{ab-3+3(a+b)}{ab-3-a-b}.$$",
        "If $a=b$, reflection across $CC_1$ would exchange $A_1$ and $B_1$, giving $C_1A_1=C_1B_1$ contrary to the hypothesis. Thus $a,b,c$ are pairwise distinct.",
        "For any point $P$, let $x,y,z$ be its powers with respect to the three circles. For example, if $O_A$ is the center of $\\omega_A$, then $x=PO_A^2-AO_A^2$. If $z-x$ is a constant multiple of $y-x$, then $x=y=0$ implies $z=0$.",
        "To find the constant, set $P=O$. Since $O$ lies strictly between the endpoints of each chord $AA_1,BB_1,CC_1$, we have $x=-OA\\cdot OA_1=(a-1)/2$. Similarly, $y=(b-1)/2$ and $z=(c-1)/2$. Thus the ratio of $y-x$ to $z-x$ is $(b-a):(c-a)$.",
        "Construct the three circles and use Mr.ComplexBash to verify the following identity for every $P$.$$(b-a)(z-x)=(c-a)(y-x).$$"
      ],
      "finish": [
        "First, some pair of circles must meet in two distinct points. Indeed, all three circles contain $O$ in their interiors. If no pair met in two points, their disks would be nested.",
        "The largest disk would contain $A,B,C$, so the interior points $A_1,B_1,C_1$ of triangle $ABC$ would lie strictly inside it. Yet one of them lies on its boundary, a contradiction.",
        "By cyclic relabeling, let $\\omega_A,\\omega_B$ be the circles that meet in two distinct points. At both intersections, $x=y=0$, giving $(b-a)z=0$. Since $a\\ne b$, we have $z=0$, so both points lie on $\\omega_C$."
      ]
    },
    "linkOnly": true
  },
  "18G1": {
    "url": "https://www.imo-official.org/assets/documents/problems/2018/IMO2018SL.pdf#page=8",
    "ja": {
      "title": "小弧上の二点を結ぶ弦",
      "python": [
        "辺 $AB$ 上に点 $D$ をとり、$\\angle BAC$ の二等分線に関して $D$ と対称な点を $E$ とする。すると $AD=AE$ である。",
        "$BD$ の垂直二等分線と $\\Gamma$ の交点のうち、小弧 $AB$ 上の点 $F$ を選ぶには、弧の中点を使えばよい。三角形 $ABC$ は鋭角なので、小弧 $AB$ は $C$ を含まない方の弧である。",
        "外心を $O$、小弧 $AB$ の中点を $M$、線分 $BD$ の中点を $P$ とする。$\\overrightarrow{OM}$ は $AB$ に垂直で小弧 $AB$ の側を向く。そこで $P$ から $\\overrightarrow{OM}$ の向きに半直線を引き、$\\Gamma$ との交点 $F$ を求める。コードでは「forward」でこの向きを指定する。",
        "同様に、小弧 $AC$ の中点を $N$、線分 $CE$ の中点を $Q$ とし、$Q$ から $\\overrightarrow{ON}$ の向きに半直線を引いて $G$ を求める。Mr.ComplexBash で $DE\\parallel FG$ を確かめる。"
      ],
      "finish": [
        "以上の計算から、直線 $DE$ と $FG$ は平行である。"
      ]
    },
    "en": {
      "title": "A chord joining two minor arcs",
      "python": [
        "Choose $D$ on $AB$ and reflect it across the bisector of $\\angle BAC$ to obtain $E$. Then $AD=AE$.",
        "The perpendicular bisector of $BD$ meets $\\Gamma$ twice. To select the point $F$ on the minor arc $AB$, let $O$ be the circumcenter, $M$ the midpoint of the minor arc $AB$, and $P$ the midpoint of $BD$. Since $ABC$ is acute, the minor arc $AB$ is the arc that does not contain $C$.",
        "The vector $\\overrightarrow{OM}$ is perpendicular to $AB$ and points toward the minor arc $AB$. Thus the ray from $P$ in the direction of $\\overrightarrow{OM}$ meets $\\Gamma$ at $F$. The keyword “forward” selects the intersection on this ray.",
        "Similarly, let $N$ be the midpoint of the minor arc $AC$ and $Q$ the midpoint of $CE$. Draw the ray from $Q$ in the direction of $\\overrightarrow{ON}$ to find $G$. Finally, use Mr.ComplexBash to verify that $DE\\parallel FG$."
      ],
      "finish": [
        "The calculation shows that $DE\\parallel FG$."
      ]
    },
    "linkOnly": true
  },
  "18G2": {
    "url": "https://www.imo-official.org/assets/documents/problems/2018/IMO2018SL.pdf#page=8",
    "ja": {
      "title": "等しい角と四点の共円",
      "python": [
        "$AM$ は $BC$ の垂直二等分線だから、$M=0,\\ A=i,\\ B=-b,\\ C=b$ とおける。ただし $b$ は実数とする。",
        "仮定の二つの角を偏角で表す。$M$ は $\\angle XPY$ の内部にあるので、半直線 $XM$ から $XP$ への回転と、半直線 $YM$ から $YP$ への回転は逆向きである。仮定より回転角の大きさは等しいから、次の積の偏角は $0$ になる。",
        "$$u=\\frac{P-X}{M-X}\\cdot\\frac{P-Y}{M-Y}.$$",
        "一方、四点 $A,P,X,Y$ が同一円周上にあることを示すには、複比",
        "$$v=\\frac{X-A}{X-P}\\cdot\\frac{Y-P}{Y-A}$$",
        "が実数であることを示せばよい。そこで $u$ が実数であると仮定し、Mr.ComplexBash で $v$ が実数であることを確かめる。どちらの判定でも、$z/w$ に $|w|^2$ を掛けて分母を払い、$z\\overline w$ の虚部を調べる。"
      ],
      "finish": [
        "複比 $v$ が実数なので、四点 $A,P,X,Y$ は同一円周上または一直線上にある。$X$ は直線 $AP$ 上にないから、四点は同一円周上にある。"
      ]
    },
    "en": {
      "title": "Equal angles and a cyclic quadrilateral",
      "python": [
        "Since $AM$ is the perpendicular bisector of $BC$, we may set $M=0,\\ A=i,\\ B=-b,\\ C=b$ with $b$ real.",
        "We express the given angles as arguments. Since $M$ lies inside $\\angle XPY$, the turns from ray $XM$ to ray $XP$ and from ray $YM$ to ray $YP$ are in opposite directions. Their magnitudes are equal by hypothesis, so the following product has argument zero.",
        "$$u=\\frac{P-X}{M-X}\\cdot\\frac{P-Y}{M-Y}.$$",
        "To prove that $A,P,X,Y$ are concyclic, it suffices to show that the cross ratio",
        "$$v=\\frac{X-A}{X-P}\\cdot\\frac{Y-P}{Y-A}$$",
        "is real. We assume that $u$ is real and use Mr.ComplexBash to verify that $v$ is real. To check whether a quotient $z/w$ is real, the code tests whether the imaginary part of $z\\overline w$ vanishes. Multiplying $z/w$ by the positive real number $|w|^2$ preserves this condition."
      ],
      "finish": [
        "Since the cross ratio $v$ is real, the four points are concyclic or collinear. As $X$ is not on $AP$, the points are concyclic."
      ]
    },
    "linkOnly": true
  },
  "18G4": {
    "url": "https://www.imo-official.org/assets/documents/problems/2018/IMO2018SL.pdf#page=8",
    "ja": {
      "title": "三つの対称点を通る円と三直線の共点",
      "python": [
        "問題文どおりに $A_2,B_2,C_2$ を作図する。求める点は直線 $AA_2$ と円 $\\Omega$ の交点である。交点の一つは $A_2$ だから、もう一つの交点を $U$ とする。",
        "あとは、直線 $BB_2,CC_2$ がともに $U$ を通ることを Mr.ComplexBash で確かめる。"
      ],
      "finish": [
        "したがって、三直線 $AA_2,BB_2,CC_2$ は円 $\\Omega$ 上の点 $U$ で交わる。"
      ]
    },
    "en": {
      "title": "Three lines meeting on a circumcircle",
      "python": [
        "Construct $A_2,B_2,C_2$ as in the problem. The point we seek must lie on both $AA_2$ and $\\Omega$. One intersection is $A_2$. Let $U$ be the other.",
        "Mr.ComplexBash verifies that both $BB_2$ and $CC_2$ pass through $U$."
      ],
      "finish": [
        "Thus $AA_2,BB_2,CC_2$ meet at the point $U$ on $\\Omega$."
      ]
    },
    "linkOnly": true
  },
  "18G5": {
    "url": "https://www.imo-official.org/assets/documents/problems/2018/IMO2018SL.pdf#page=8",
    "ja": {
      "title": "三本の垂直二等分線が作る三角形の外接円",
      "python": [
        "直線 $AI,BI$ 上にそれぞれ $D,E$ をとれば、直線 $\\ell$ はこの二点を結ぶ直線 $DE$ になる。$F=DE\\cap CI$ とし、三本の垂直二等分線 $x,y,z$ を引く。三角形 $\\Theta$ の頂点を",
        "$$U=y\\cap z,\\quad V=z\\cap x,\\quad W=x\\cap y$$",
        "とする。Mr.ComplexBash で、三角形 $UVW$ の外接円と $\\omega$ が接することを確かめる。"
      ],
      "finish": [
        "したがって、三角形 $\\Theta$ の外接円は $\\omega$ に接する。"
      ]
    },
    "en": {
      "title": "A triangle formed by three perpendicular bisectors",
      "python": [
        "Choose $D$ on $AI$ and $E$ on $BI$. This determines $\\ell$ as the line $DE$. Let $F=DE\\cap CI$ and draw the perpendicular bisectors $x,y,z$. The vertices of $\\Theta$ are",
        "$$U=y\\cap z,\\quad V=z\\cap x,\\quad W=x\\cap y.$$",
        "Mr.ComplexBash verifies that the circumcircle of $UVW$ is tangent to $\\omega$."
      ],
      "finish": [
        "Thus the circumcircle of $\\Theta$ is tangent to $\\omega$."
      ]
    },
    "linkOnly": true
  },
  "18G7": {
    "url": "https://www.imo-official.org/assets/documents/problems/2018/IMO2018SL.pdf#page=8",
    "ja": {
      "title": "三つの外心から下ろした垂線が作る三角形",
      "python": [
        "三直線が作る三角形の頂点を",
        "$$U=\\ell_B\\cap\\ell_C,\\; V=\\ell_C\\cap\\ell_A,\\; W=\\ell_A\\cap\\ell_B$$",
        "とする。直線 $OP$ が三角形 $UVW$ の外接円に接することを、Mr.ComplexBash の計算で確かめる。"
      ],
      "finish": [
        "直線 $OP$ は三角形 $UVW$ の外接円に接するので、題意は示された。"
      ]
    },
    "en": {
      "title": "Perpendiculars through three circumcenters",
      "python": [
        "Let the vertices of the triangle formed by the three lines be",
        "$$U=\\ell_B\\cap\\ell_C,\\; V=\\ell_C\\cap\\ell_A,\\; W=\\ell_A\\cap\\ell_B.$$",
        "Mr.ComplexBash verifies that $OP$ is tangent to the circumcircle of $UVW$."
      ],
      "finish": [
        "Thus $OP$ is tangent to the circumcircle of $UVW$, as required."
      ]
    },
    "linkOnly": true
  },
  "20G1": {
    "url": "https://www.imo-official.org/assets/documents/problems/2020/IMO2020SL.pdf#page=10",
    "ja": {
      "title": "底辺の中点と二つの垂線の足",
      "python": [
        "底辺 $AB$ の中点 $M$ が三角形 $ABC$ の外心であることを示そう。外接円の弦 $AB,CF$ のうち、$AB$ の垂直二等分線はすでに $M$ を通る。あとは $MC=MF$ を示せばよい。",
        "$F$ を求めるには、三点 $P,E,F$ が一直線上にあるという仮定を使う。直線 $PE$ と三角形 $CPQ$ の外接円との交点のうち、$P$ でない方が $F$ である。",
        "$M=0,\\ A=-1,\\ B=1$ とおく。$CA=CB$ より $C=ih$ と書ける。$D=d$ とし、$h,d$ を実数とすると、垂線の足は$$P=\\frac{h-id}{h-i},\\qquad Q=-\\frac{h-id}{h+i}.$$分子の絶対値は等しく、分母は互いに共役だから $MP=MQ$ であり、$M$ は $PQ$ の垂直二等分線上にある。",
        "$PQ$ の垂直二等分線と $CQ$ の交点 $E$ を求め、直線 $PE$ を使って $F$ を求めると、$$E=\\frac{d+ih}{1-d},\\quad F=ih\\,\\frac{h-id}{h+id}.$$$F$ の式で $h-id$ と $h+id$ は互いに共役なので、$|F|=|ih|=|C|$、すなわち $MF=MC$ である。"
      ],
      "finish": [
        "弦 $AB,CF$ の垂直二等分線は $M$ で交わる。よって $AB$ は直径であり、$\\angle ACB=90^\\circ$ となる。"
      ]
    },
    "en": {
      "title": "The midpoint of the base and the feet of the perpendiculars",
      "python": [
        "Let $M$ be the midpoint of $AB$. We want to prove that $M$ is the circumcenter of $ABC$. Consider the chords $AB,CF$. The perpendicular bisector of the first passes through $M$ by definition. It remains to show that $MC=MF$.",
        "To locate $F$, use the collinearity of $P,E,F$. The line $PE$ meets the circumcircle of $CPQ$ at $P$ and therefore again at $F$.",
        "Set $M=0,\\ A=-1,\\ B=1$. Since $CA=CB$, we can write $C=ih$. Put $D=d$, where $h,d$ are real. Projecting $D$ onto $BC$ and $CA$ gives$$P=\\frac{h-id}{h-i},\\qquad Q=-\\frac{h-id}{h+i}.$$The numerators have equal magnitudes and the denominators are conjugates, so $MP=MQ$. This also puts $M$ on the perpendicular bisector of $PQ$.",
        "Intersect the perpendicular bisector of $PQ$ with $CQ$ to find $E$, then use $PE$ to find $F$. This gives$$E=\\frac{d+ih}{1-d},\\quad F=ih\\,\\frac{h-id}{h+id}.$$The numerator and denominator of the fraction in $F$ are conjugates. Hence $|F|=|ih|=|C|$, or $MF=MC$."
      ],
      "finish": [
        "The perpendicular bisectors of $AB$ and $CF$ meet at $M$. Thus $AB$ is a diameter and $\\angle ACB=90^\\circ$."
      ]
    },
    "linkOnly": true
  },
  "20G2": {
    "url": "https://www.imo-official.org/assets/documents/problems/2020/IMO2020SL.pdf#page=10",
    "ja": {
      "title": "二組の角の比と二等分線の交点",
      "python": [
        "$\\alpha=\\angle PAD,\\ \\beta=\\angle CBP$ とおく。角の比から $\\angle BAP=2\\beta,\\ \\angle PBA=2\\alpha$ なので、まず三角形 $ABP$ が相似を除いて決まる。",
        "$A=0$ とし、$B$ を正の実軸上、$P$ を実軸の上側にとる。三角形 $ABP$ の外接円の直径を $1$ とすると、正弦定理より$$B=\\sin(2\\alpha+2\\beta),\\quad P=e^{2i\\beta}\\sin 2\\alpha.$$",
        "$x=e^{i\\alpha},\\ y=e^{i\\beta}$ とおく。$D$ は、半直線 $AP$ を反時計回りに $\\alpha$、半直線 $PA$ を時計回りに $3\\alpha$ 回して得られる二本の半直線の交点である。二本の半直線に沿う単位ベクトルはそれぞれ $xy^2,-y^2/x^3$ である。そこで $U=xy^2,\\ V=P+y^2/x^3$ とおく。$V$ は $P$ から $D$ と反対側にあるが、直線 $PV$ は $D$ を通るので $D=AU\\cap PV$ である。",
        "同様に、半直線 $BP$ を時計回りに $\\beta$、半直線 $PB$ を反時計回りに $3\\beta$ 回して $C$ を求める。",
        "内角の二等分線の方向は、両辺に沿う単位ベクトルの和で求まる。例えば $\\angle ADP$ では、$D$ から $A,P$ へ向かう単位ベクトルを足すと$$-xy^2+\\frac{y^2}{x^3}=-2i\\sin 2\\alpha\\cdot\\frac{y^2}{x}.$$したがって $L=y^2/x$ とすれば、$\\angle ADP$ の二等分線は $D$ を通り $AL$ に垂直な直線である。",
        "同様に $R=y/x^2$ とすれば、$\\angle PCB$ の二等分線は $C$ を通り $AR$ に垂直な直線である。二等分線の交点を $Q$ とし、Mr.ComplexBash で $AQ=BQ$ を確かめる。"
      ],
      "finish": [
        "したがって、$AQ=BQ$ である。"
      ]
    },
    "en": {
      "title": "Two angle ratios and the intersection of two bisectors",
      "python": [
        "Set $\\alpha=\\angle PAD$ and $\\beta=\\angle CBP$. The angle ratios give $\\angle BAP=2\\beta$ and $\\angle PBA=2\\alpha$, determining triangle $ABP$ up to similarity.",
        "Set $A=0$ and place $B$ on the positive real axis and $P$ above it. Scale the circumcircle of $ABP$ to have diameter $1$. The sine rule gives$$B=\\sin(2\\alpha+2\\beta),\\quad P=e^{2i\\beta}\\sin 2\\alpha.$$",
        "Write $x=e^{i\\alpha},\\ y=e^{i\\beta}$. Rotate the ray $AP$ counterclockwise through $\\alpha$ and the ray $PA$ clockwise through $3\\alpha$. The resulting rays meet at $D$. Their unit direction vectors are $xy^2$ and $-y^2/x^3$, respectively. Set $U=xy^2,\\ V=P+y^2/x^3$. Although $V$ lies on the ray opposite $PD$, the line $PV$ passes through $D$. Thus $D=AU\\cap PV$.",
        "Similarly, rotate $BP$ clockwise through $\\beta$ and $PB$ counterclockwise through $3\\beta$. The resulting rays meet at $C$.",
        "The sum of the unit vectors along the sides of an angle points along its internal bisector. For $\\angle ADP$, the unit vectors from $D$ toward $A$ and $P$ add up to$$-xy^2+\\frac{y^2}{x^3}=-2i\\sin 2\\alpha\\cdot\\frac{y^2}{x}.$$Thus, with $L=y^2/x$, the bisector of $\\angle ADP$ is the perpendicular to $AL$ through $D$.",
        "Similarly, with $R=y/x^2$, the bisector of $\\angle PCB$ is the perpendicular to $AR$ through $C$. Intersect the two bisectors at $Q$ and use Mr.ComplexBash to verify that $AQ=BQ$."
      ],
      "finish": [
        "Hence $AQ=BQ$."
      ]
    },
    "linkOnly": true
  },
  "20G3": {
    "url": "https://www.imo-official.org/assets/documents/problems/2020/IMO2020SL.pdf#page=10",
    "ja": {
      "title": "対角が等しい四角形と二円の接触",
      "python": [
        "$\\angle BAD$ と $\\angle BCD$ は等しいが、$A,C$ は直線 $BD$ の反対側にある。円周角の定理の逆を使えるように、直線 $BD$ に関して $A$ と対称な点を $A'$ とする。",
        "$A',C$ は直線 $BD$ の同じ側にあり、$\\angle BA'D=\\angle BCD$ だから、$A'$ は三角形 $BCD$ の外接円上にある。そこでコードでは、先に外接円上に $A'$ をとり、直線 $BD$ に関して $A'$ と対称な点を $A$ とする。",
        "問題文に従って $E,F,K,L$ を作図する。三角形 $BEK,DFL$ の外接円の半径を $r,s$、中心間の距離を $d$ とする。外接なら $d=r+s$、内接なら $d=|r-s|$ なので、Mr.ComplexBash で次の等式を確かめる。$$\\bigl(d^2-r^2-s^2\\bigr)^2=4r^2s^2.$$"
      ],
      "finish": [
        "計算結果から $d=r+s$ または $d=|r-s|$ となる。もし二円が一致すれば、直線 $BD$ 上の三点 $B,D,K$ が同じ円に属する。$K\\ne B$ より $K=D$ となり、$AE\\perp BC$ だから $AD\\perp BC$ である。",
        "ところが、$\\angle B,\\angle D$ は鈍角で $\\angle A=\\angle C$ だから、$\\angle C$ は鋭角である。したがって $90^\\circ<\\angle C+\\angle D<270^\\circ$ となる。$AD\\perp BC$ なら $\\angle C+\\angle D$ は $90^\\circ$ または $270^\\circ$ になるので矛盾する。よって二円は異なり、互いに接する。"
      ]
    },
    "en": {
      "title": "Tangent circles in a quadrilateral with equal opposite angles",
      "python": [
        "The angles $BAD$ and $BCD$ are equal, but $A$ and $C$ lie on opposite sides of $BD$. To use the converse of the inscribed angle theorem, reflect $A$ across $BD$ to obtain $A'$.",
        "Since $A'$ and $C$ lie on the same side of $BD$ and $\\angle BA'D=\\angle BCD$, the point $A'$ lies on the circumcircle of $BCD$. The code therefore chooses $A'$ on this circle first and reflects it across $BD$ to obtain $A$.",
        "Construct $E,F,K,L$ as in the problem. Let $r,s$ be the circumradii of $BEK,DFL$ and $d$ the distance between their centers. External tangency gives $d=r+s$ and internal tangency gives $d=|r-s|$. The following identity covers both cases. We verify it with Mr.ComplexBash.$$\\bigl(d^2-r^2-s^2\\bigr)^2=4r^2s^2.$$"
      ],
      "finish": [
        "The identity gives $d=r+s$ or $d=|r-s|$. If the circles coincided, the collinear points $B,D,K$ would lie on one circle. Since $K\\ne B$, this would force $K=D$ and hence $AD\\perp BC$, as $AE\\perp BC$.",
        "But $\\angle B$ and $\\angle D$ are obtuse and $\\angle A=\\angle C$, so $\\angle C$ is acute. Hence $90^\\circ<\\angle C+\\angle D<270^\\circ$. If $AD\\perp BC$, this sum would be $90^\\circ$ or $270^\\circ$, a contradiction. Thus the circles are distinct and tangent."
      ]
    },
    "linkOnly": true
  },
  "20G5": {
    "url": "https://www.imo-official.org/assets/documents/problems/2020/IMO2020SL.pdf#page=10",
    "ja": {
      "title": "四つの内接円の共通内接線",
      "python": [
        "四つの円の中心を順に $I_1,I_2,I_3,I_4$ とする。二円の中心から共通内接線に垂線を下ろすと、相似な二つの直角三角形ができる。よって二本の共通内接線はともに、中心を結ぶ線分を半径の比に内分する点を通る。$\\omega_1,\\omega_3$ についての内分点を $X$、$\\omega_2,\\omega_4$ についての内分点を $Y$ とし、$X=Y$ を示そう。",
        "$p=AC,\\ q=BD,\\ t=BK/BA$ とおく。$KL\\parallel AC$ より $BL/BC=t$、$LM\\parallel BD$ より $CM/CD=1-t$ である。菱形の辺の長さを比べると、$$tp=KL=LM=(1-t)q.$$よって $t=q/(p+q)$ となり、菱形の頂点が決まる。",
        "外接円を単位円とし、$A,B,C,D$ を反時計回りに並べる。$B$ を含まない弧 $AC$ の中点を $U$ とすると、$iU$ は $C$ から $A$ に向かう単位ベクトルである。よって $A-C=ipU$ から $p=\\operatorname{Im}((A-C)/U)$ と計算する。同様に、$C$ を含まない弧 $BD$ の中点を $V$ とすると、$q=\\operatorname{Im}((B-D)/V)$ となる。",
        "三角形 $BAC$ は、点 $B$ を中心に $t$ 倍に縮小すると三角形 $BKL$ に移る。したがって三角形 $BAC$ の内心を $J_2$ とすれば、$I_2=B+t(J_2-B)$ である。同様に、$I_4$ は $D$ を中心に $t$ 倍、$I_1,I_3$ はそれぞれ $A,C$ を中心に $1-t$ 倍して求める。",
        "三角形 $I_1KN,I_2LK,I_3ML,I_4NM$ の面積を順に $s_1,s_2,s_3,s_4$ とする。菱形の辺を底辺とすれば、底辺の長さはすべて等しく、高さは各円の半径に等しい。よって半径の比は面積の比に等しい。内分点の公式より、$$X=\\frac{s_3I_1+s_1I_3}{s_1+s_3},\\quad Y=\\frac{s_4I_2+s_2I_4}{s_2+s_4}.$$Mr.ComplexBash で $X=Y$ を確かめる。"
      ],
      "finish": [
        "したがって、四本の共通内接線はすべて点 $X$ を通る。"
      ]
    },
    "en": {
      "title": "Internal common tangents of two pairs of incircles",
      "python": [
        "Let $I_1,I_2,I_3,I_4$ be the centers of the four circles in order. Dropping perpendiculars from two centers to a common internal tangent gives similar right triangles. Hence both common internal tangents pass through the point dividing the segment between the centers in the ratio of the radii. Call this point $X$ for $\\omega_1,\\omega_3$ and $Y$ for $\\omega_2,\\omega_4$. Our goal is $X=Y$.",
        "Set $p=AC,\\ q=BD,\\ t=BK/BA$. Then $KL\\parallel AC$ gives $BL/BC=t$, and $LM\\parallel BD$ gives $CM/CD=1-t$. Comparing sides of the rhombus gives$$tp=KL=LM=(1-t)q.$$Thus $t=q/(p+q)$, which determines the vertices of the rhombus.",
        "Take the circumcircle as the unit circle and label $A,B,C,D$ counterclockwise. Let $U$ be the midpoint of the arc $AC$ not containing $B$. Then $iU$ is the unit vector from $C$ toward $A$, so $A-C=ipU$. Thus $p=\\operatorname{Im}((A-C)/U)$. Similarly, if $V$ is the midpoint of the arc $BD$ that avoids $C$, then $q=\\operatorname{Im}((B-D)/V)$.",
        "A dilation about $B$ with scale factor $t$ takes triangle $BAC$ to triangle $BKL$. Thus if $J_2$ is the incenter of $BAC$, then $I_2=B+t(J_2-B)$. Similarly, use a dilation of factor $t$ about $D$ for $I_4$ and dilations of factor $1-t$ about $A,C$ for $I_1,I_3$, respectively.",
        "Let $s_1,s_2,s_3,s_4$ be the areas of $I_1KN,I_2LK,I_3ML,I_4NM$, respectively. Each triangle has a side of the rhombus as its base and the corresponding radius as its altitude. The four bases have equal length. We can therefore use the areas in place of the radii to write$$X=\\frac{s_3I_1+s_1I_3}{s_1+s_3},\\quad Y=\\frac{s_4I_2+s_2I_4}{s_2+s_4}.$$Mr.ComplexBash verifies that $X=Y$."
      ],
      "finish": [
        "Thus all four common internal tangents pass through $X$."
      ]
    },
    "linkOnly": true
  },
  "20G6": {
    "url": "https://www.imo-official.org/assets/documents/problems/2020/IMO2020SL.pdf#page=10",
    "ja": {
      "title": "内心を通る円と傍心を通る円",
      "python": [
        "内心 $I$ から辺 $BC$ に下ろした垂線の足が接点 $D$ である。あとは問題文のとおりに $I_A,E,F$ を作図し、Mr.ComplexBash で三角形 $AID$ と $I_AEF$ の外接円が接することを確かめる。"
      ],
      "finish": [
        "以上より、三角形 $AID$ と $I_AEF$ の外接円は接する。"
      ]
    },
    "en": {
      "title": "A circle through the incenter and another through an excenter",
      "python": [
        "The foot of the perpendicular from the incenter $I$ to $BC$ is the point of tangency $D$. Construct $I_A,E,F$ as in the problem and use Mr.ComplexBash to check that the circumcircles of $AID$ and $I_AEF$ are tangent."
      ],
      "finish": [
        "Thus the circumcircles of $AID$ and $I_AEF$ are tangent."
      ]
    },
    "linkOnly": true
  },
  "20G7": {
    "url": "https://www.imo-official.org/assets/documents/problems/2020/IMO2020SL.pdf#page=11",
    "ja": {
      "title": "三辺の中点を結ぶ直線と四円の共通点",
      "python": [
        "辺 $BC,CA,AB$ の中点をそれぞれ $U,V,W$ とし、直線 $VW,WU,UV$ に関して $P$ と対称な点をそれぞれ $D,E,F$ とする。",
        "$\\omega_A,\\omega_B$ はともに $P$ を通るので、もう一つの交点が残る二円にも属するかを調べよう。$\\omega_A,\\omega_B$ の中心をそれぞれ $O_A,O_B$ とする。",
        "もし二円が一致すれば、$A,B,P$ を通るので三角形 $ABC$ の外接円である。すると外心は弦 $PD,PE$ の垂直二等分線 $VW,WU$ の交点 $W$ となる。$W$ は $AB$ の中点だから $\\angle ACB=90^\\circ$ となり、鋭角三角形であることに反する。",
        "直線 $O_AO_B$ に関して $P$ と対称な点を $T$ とする。この直線は二円の中心を通るので、どちらの円もこの直線に関して対称である。よって $T$ は両円上にある。二円が $P$ で接する場合は $T=P$ となる。",
        "$AD,BE,CF$ の垂直二等分線が作る三角形の頂点を $X,Y,Z$ とする。Mr.ComplexBash で $T$ が三角形 $XYZ$ の外接円 $\\omega$ と円 $\\omega_C$ の両方に属することを確かめる。"
      ],
      "finish": [
        "よって、四つの円は点 $T$ を共有する。"
      ]
    },
    "en": {
      "title": "Reflections across the midlines and a point on four circles",
      "python": [
        "Let $U,V,W$ be the midpoints of $BC,CA,AB$, respectively. Reflect $P$ across $VW,WU,UV$ to obtain $D,E,F$, respectively.",
        "The circles $\\omega_A,\\omega_B$ both pass through $P$. We will test whether their second intersection lies on the remaining two circles. Denote their centers by $O_A,O_B$, respectively.",
        "If the two circles coincided, the common circle would pass through $A,B,P$ and hence be the circumcircle of $ABC$. Its center would be the intersection $W$ of the perpendicular bisectors $VW,WU$ of the chords $PD,PE$. But $W$ is the midpoint of $AB$, so $\\angle ACB=90^\\circ$, contradicting the assumption that $ABC$ is acute.",
        "Reflect $P$ across $O_AO_B$ to obtain $T$. The line passes through both centers, so the reflection preserves each circle. Thus $T$ lies on both circles. If they are tangent at $P$, then $T=P$.",
        "Let $X,Y,Z$ be the vertices of the triangle formed by the perpendicular bisectors of $AD,BE,CF$. Mr.ComplexBash verifies that $T$ lies on its circumcircle $\\omega$ and on $\\omega_C$."
      ],
      "finish": [
        "Thus all four circles pass through $T$."
      ]
    },
    "linkOnly": true
  },
  "20G8": {
    "url": "https://www.imo-official.org/assets/documents/problems/2020/IMO2020SL.pdf#page=11",
    "ja": {
      "title": "内心で接する二円と三点の共線性",
      "python": [
        "二円 $\\omega_B,\\omega_C$ が $I$ で接するので、二円の中心 $O_B,O_C$ と $I$ は一直線上にある。図全体を回転して直線 $O_BO_C$ を実軸に平行にする。$U=I+1$ とおけば、直線 $IU$ が二円の中心を通る。",
        "$\\omega_B$ は $B,I$ を通るから、$O_B$ は直線 $IU$ と線分 $BI$ の垂直二等分線との交点である。同様に、直線 $IU$ と線分 $CI$ の垂直二等分線との交点が $O_C$ である。",
        "二円が決まったので、問題文に従って $P,Q,M,N,X,Y$ を作図し、Mr.ComplexBash で三点 $A,X,Y$ の共線性を確かめる。"
      ],
      "finish": [
        "以上の計算から、三点 $A,X,Y$ は一直線上にある。"
      ]
    },
    "en": {
      "title": "Two circles tangent at the incenter",
      "python": [
        "Since $\\omega_B,\\omega_C$ are tangent at $I$, their centers $O_B,O_C$ are collinear with $I$. Rotate the diagram so that $O_BO_C$ is parallel to the real axis. Setting $U=I+1$ then gives $IU$ as the line of centers.",
        "Since $\\omega_B$ passes through $B,I$, its center $O_B$ is the intersection of $IU$ with the perpendicular bisector of $BI$. Similarly, $O_C$ is the intersection of $IU$ with the perpendicular bisector of $CI$.",
        "Now construct $P,Q,M,N,X,Y$ as in the problem and use Mr.ComplexBash to verify that $A,X,Y$ are collinear."
      ],
      "finish": [
        "Thus $A,X,Y$ are collinear."
      ]
    },
    "linkOnly": true
  },
  "22G1": {
    "url": "https://www.imo-official.org/assets/documents/problems/2022/IMO2022SL.pdf#page=8",
    "ja": {
      "title": "五角形の二辺の延長上にある四点",
      "python": [
        "$T$ を原点とし、$B=1$ とおく。三辺の長さがそれぞれ等しいので、$\\triangle TBC\\cong\\triangle TDE$ である。$T$ は凸五角形の内点だから、二つの三角形の頂点は同じ向きに並ぶ。したがって $T$ を中心とする一つの回転で $B$ は $D$ に、$C$ は $E$ に移る。回転を表す単位複素数を $r$ とすれば、$D=r,\\ E=rC$ である。",
        "次に、$\\angle TBA=\\angle AET$ を使って、半直線 $BA$ の向きから半直線 $EA$ の向きを求める。$B$ から $A$ に向かう単位ベクトルを $u$ とする。$BT$ から $BA$ への回転と $EA$ から $ET$ への回転は同じ向きなので、$$\\arg\\frac{u}{-1}=\\arg\\frac{-E}{A-E}.$$",
        "よって $A-E$ と $E/u$ の偏角は等しい。そこで $U=1+u,\\ V=E+E/u$ とおき、直線 $BU$ と $EV$ の交点として $A$ を求める。",
        "問題文どおりに $P,Q,R,S$ を作図し、Mr.ComplexBash で四点の共円性を確かめる。"
      ],
      "finish": [
        "したがって、四点 $P,S,Q,R$ は同一円周上にある。"
      ]
    },
    "en": {
      "title": "Four points on the extensions of two sides of a pentagon",
      "python": [
        "Take $T$ as the origin and put $B=1$. By the three length equalities, $\\triangle TBC\\cong\\triangle TDE$. Since $T$ lies inside the convex pentagon, the triangles have the same orientation. A single rotation about $T$ therefore takes $B$ to $D$ and $C$ to $E$. If $r$ is the unit complex number representing this rotation, then $D=r$ and $E=rC$.",
        "Use $\\angle TBA=\\angle AET$ to find the direction of $EA$ from that of $BA$. Let $u$ be the unit vector from $B$ to $A$. The turns from $BT$ to $BA$ and from $EA$ to $ET$ have the same orientation, so$$\\arg\\frac{u}{-1}=\\arg\\frac{-E}{A-E}.$$",
        "Thus $A-E$ and $E/u$ have the same argument. Put $U=1+u$ and $V=E+E/u$. Then $A$ is the intersection of $BU$ and $EV$.",
        "Construct $P,Q,R,S$ as in the problem and use Mr.ComplexBash to check that they are concyclic."
      ],
      "finish": [
        "Thus $P,S,Q,R$ lie on one circle."
      ]
    },
    "linkOnly": true
  },
  "22G2": {
    "url": "https://www.imo-official.org/assets/documents/problems/2022/IMO2022SL.pdf#page=8",
    "ja": {
      "title": "二つの外接円から得られる四点の共円性",
      "python": [
        "$DX=DA$ より、$X$ は中心 $D$、半径 $DA$ の円上にある。三角形 $ABD$ の外接円とこの円との交点の一つは $A$ だから、もう一つの交点が $X$ である。同様に、三角形 $ACE$ の外接円と中心 $E$、半径 $EA$ の円から $Y$ を求める。",
        "Mr.ComplexBash で四点 $B,C,X,Y$ の共円性を調べると、判定に使う行列式は $0$ となる。したがって四点は同一円周上にあるか、一直線上にある。",
        "四点が一直線上にある場合、$X$ は直線 $BC$ と三角形 $ABD$ の外接円との交点なので、$B$ か $D$ である。$DX=DA>0$ より $X=B$ となる。同様に $Y=C$ だから、三角形 $ABC$ の外接円が四点を通る。"
      ],
      "finish": [
        "したがって、四点 $B,C,X,Y$ は同一円周上にある。"
      ]
    },
    "en": {
      "title": "Four concyclic points from two circumcircles",
      "python": [
        "Since $DX=DA$, the point $X$ lies on the circle with center $D$ and radius $DA$. This circle and the circumcircle of $ABD$ meet at $A$, so their other intersection is $X$. Similarly, the circumcircle of $ACE$ and the circle with center $E$ and radius $EA$ give $Y$.",
        "Mr.ComplexBash verifies that the determinant in the concyclicity test for $B,C,X,Y$ vanishes. Hence the four points are concyclic or collinear.",
        "If they are collinear, $X$ lies on both $BC$ and the circumcircle of $ABD$, so it is either $B$ or $D$. Since $DX=DA>0$, we have $X=B$. Similarly, $Y=C$, so the circumcircle of $ABC$ contains all four points."
      ],
      "finish": [
        "Thus $B,C,X,Y$ are concyclic."
      ]
    },
    "linkOnly": true
  },
  "22G3": {
    "url": "https://www.imo-official.org/assets/documents/problems/2022/IMO2022SL.pdf#page=8",
    "ja": {
      "title": "二本の接線はどこで交わるか",
      "python": [
        "接線の条件から $Q$ を求める。三角形 $ADQ$ の外心 $U$ は、$A$ を通り $AC$ に垂直な直線と $AD$ の垂直二等分線との交点である。中心 $U$、半径 $UA$ の円が直線 $AB$ と再び交わる点が $Q$ である。同様に三角形 $BCP$ の外心 $V$ を求め、$P$ を作図する。",
        "結論に現れる二本の接線のうち、$A$ での接線を $x$、$B$ での接線を $y$ とする。Mr.ComplexBash で三直線 $CD,x,y$ の共点条件を調べると、直線の方程式の係数からなる行列式が $0$ になる。",
        "三直線がすべて平行な場合も行列式は $0$ になるので、$CD$ と $x$ が平行でないことを示そう。三角形 $ANQ$ の外心を $U_1$ とすれば $x\\perp AU_1$ だから、$AU_1$ と $CD$ が垂直でないことを示せばよい。"
      ],
      "finish": [
        "$A$ を原点とし、$C,D,U,U_1$ の位置ベクトルを順に $c,d,u,v$ と書く。$AC$ は三角形 $ADQ$ の外接円に $A$ で接し、$UA=UD$ だから、",
        "$$u\\cdot c=0,\\qquad u\\cdot d=\\frac{|d|^2}{2}.$$",
        "一方、$U_1A=U_1N$ で $N$ は $AD$ の中点だから、$v\\cdot d=|d|^2/4$ となる。したがって $w=v-u$ とおくと、",
        "$$w\\cdot d=-\\frac{|d|^2}{4}<0.$$",
        "$U,U_1$ はともに $AQ$ の垂直二等分線上にあるので、$w$ は $AB$ に垂直である。$C,D$ は直線 $AB$ の同じ側にあるから、$w\\cdot c$ も負である。",
        "$u\\cdot c=0$ より $v\\cdot c=w\\cdot c<0<v\\cdot d$ だから、$v\\cdot(d-c)>0$ である。よって $AU_1$ と $CD$ は垂直ではなく、接線 $x$ は $CD$ と交わる。行列式が $0$ なので、接線 $y$ もその交点を通る。"
      ]
    },
    "en": {
      "title": "Where do the two tangents meet?",
      "python": [
        "Let $U$ be the circumcenter of $ADQ$. Since $AC$ is tangent at $A$, we have $AU\\perp AC$. Also, $UA=UD$, so $U$ lies on the perpendicular bisector of $AD$. These conditions determine $U$. The circle with center $U$ and radius $UA$ meets $AB$ again at $Q$. Similarly, find the circumcenter $V$ of $BCP$ and construct $P$.",
        "Let $x$ be the tangent at $A$ to the circumcircle of $ANQ$, and $y$ the tangent at $B$ to the circumcircle of $BMP$. Form a matrix whose rows are the coefficients in the equations of the lines $CD,x,y$. Mr.ComplexBash verifies that its determinant vanishes.",
        "The determinant also vanishes when all three lines are parallel. To rule this out, we show that $CD$ and $x$ are not parallel. Let $U_1$ be the circumcenter of $ANQ$. Since $x\\perp AU_1$, it suffices to show that $AU_1$ is not perpendicular to $CD$."
      ],
      "finish": [
        "Take $A$ as the origin and let $c,d,u,v$ be the position vectors of $C,D,U,U_1$. Since $AC$ is tangent to the circumcircle of $ADQ$ at $A$ and $UA=UD$, we have",
        "$$u\\cdot c=0,\\qquad u\\cdot d=\\frac{|d|^2}{2}.$$",
        "As $U_1A=U_1N$ and $N$ is the midpoint of $AD$, we also have $v\\cdot d=|d|^2/4$. Thus $w=v-u$ satisfies",
        "$$w\\cdot d=-\\frac{|d|^2}{4}<0.$$",
        "Both $U$ and $U_1$ lie on the perpendicular bisector of $AQ$, so $w$ is perpendicular to $AB$. Since $C$ and $D$ are on the same side of $AB$, the dot product $w\\cdot c$ is negative as well.",
        "Since $u\\cdot c=0$, we have $v\\cdot c=w\\cdot c<0<v\\cdot d$, so $v\\cdot(d-c)>0$. Thus $AU_1$ is not perpendicular to $CD$, and the tangent $x$ meets $CD$. The vanishing determinant implies that the tangent $y$ passes through their intersection."
      ]
    },
    "linkOnly": true
  },
  "22G4": {
    "url": "https://www.imo-official.org/assets/documents/problems/2022/IMO2022SL.pdf#page=8",
    "ja": {
      "title": "等距離の条件から接線を求める",
      "python": [
        "条件 $OW=OD$ から先に $W$ を求めよう。$DW\\perp BC$ より、線分 $DW$ の垂直二等分線は、$O$ を通り $BC$ に平行な直線である。",
        "$BC$ を $DW$ の垂直二等分線に関して折り返すと、$W$ を通る直線が得られる。$BC$ を $O$ のまわりに $180^\\circ$ 回転しても同じ直線が得られるので、$B$ の移る先を $U$ とし、$U$ を通り $BC$ に平行な直線と $AO$ との交点を $W$ とする。",
        "$W$ から $BC$ に下ろした垂線の足が $D$ である。続いて $X,Y,Z$ を作図し、Mr.ComplexBash で直線 $DZ$ と三角形 $AXY$ の外接円が接することを確かめる。"
      ],
      "finish": [
        "以上の計算から、直線 $DZ$ は三角形 $AXY$ の外接円に $Z$ で接する。"
      ]
    },
    "en": {
      "title": "A tangent determined by two equal distances",
      "python": [
        "Use $OW=OD$ to locate $W$ first. Since $DW\\perp BC$, the perpendicular bisector of $DW$ is the parallel to $BC$ through $O$.",
        "Reflecting $BC$ across the perpendicular bisector of $DW$ gives a line through $W$. A half-turn about $O$ sends $BC$ to the same line. Let $U$ be the image of $B$ under the half-turn. Then $W$ is the intersection of $AO$ with the parallel to $BC$ through $U$.",
        "Project $W$ orthogonally onto $BC$ to obtain $D$. Construct $X,Y,Z$ as in the problem. Mr.ComplexBash verifies that $DZ$ is tangent to the circumcircle of $AXY$."
      ],
      "finish": [
        "Thus $DZ$ is tangent to the circumcircle of $AXY$ at $Z$."
      ]
    },
    "linkOnly": true
  },
  "22G5": {
    "url": "https://www.imo-official.org/assets/documents/problems/2022/IMO2022SL.pdf#page=8",
    "ja": {
      "title": "平行な二直線から作る二つの外接円",
      "python": [
        "図を回転し、$\\ell_1,\\ell_2$ を虚軸に平行にする。直線 $BC$ 上に $X_1$ を、直線 $AB$ 上に $Z_2$ をとれば、$X_1$ を通る $\\ell_1$ と $Z_2$ を通る $\\ell_2$ が決まる。問題文の三本の垂線を引き、三角形 $\\Delta_j$ の頂点を $U_j,V_j,W_j$ とする。",
        "二つの外接円の半径を $R,S$、中心間の距離を $d$ とする。Mr.ComplexBash で接触条件を調べると、$$\\bigl(d^2-R^2-S^2\\bigr)^2=4R^2S^2.$$よって $d=R+S$ または $d=|R-S|$ となる。$d=|R-S|$ は二円が一致するときにも成り立つので、外心が異なることを示す。"
      ],
      "finish": [
        "鉛直線 $\\ell$ の横座標を $t$ とする。$\\ell$ と直線 $BC,CA,AB$ との各交点の座標は $t$ の一次式または定数である。三本の垂線の向きは一定だから、二本ずつの交点の座標も $t$ の一次式または定数となる。三角形の各辺の垂直二等分線も向きが一定なので、外心の座標についても同じことがいえる。",
        "もし $t$ の異なる二つの値に対して外心が一致すれば、外心の座標はどちらも定数となる。どの二本の鉛直線についても $d=0$ となるので、上の等式から半径も一定となる。",
        "ところが、$\\ell$ を十分遠くまで動かせば、$\\ell$ と $BC$ の交点で $BC$ に立てた垂線は、固定された外接円と交わらなくなる。垂線は三角形の二頂点を通るから、これは矛盾である。よって二つの外接円は異なり、互いに接する。"
      ]
    },
    "en": {
      "title": "Circumcircles arising from parallel lines",
      "python": [
        "Rotate the figure so that $\\ell_1,\\ell_2$ are vertical. Choose $X_1$ on $BC$ and $Z_2$ on $AB$, and draw the vertical lines $\\ell_1,\\ell_2$ through them, respectively. The three perpendiculars for $\\ell_j$ meet in pairs at $U_j,V_j,W_j$, the vertices of $\\Delta_j$.",
        "Let $R,S$ be the circumradii and $d$ the distance between the circumcenters. The tangency test in Mr.ComplexBash gives$$\\bigl(d^2-R^2-S^2\\bigr)^2=4R^2S^2.$$Hence $d=R+S$ or $d=|R-S|$. Since $d=|R-S|$ also holds for coincident circles, we must check that the circumcenters are distinct."
      ],
      "finish": [
        "Let $t$ be the horizontal coordinate of a vertical line $\\ell$. Each coordinate of its intersections with $BC,CA,AB$ is an affine function of $t$. The three perpendiculars have fixed directions, so the coordinates of their pairwise intersections are affine in $t$ as well. Applying the same argument to the perpendicular bisectors through the side midpoints gives the same result for the circumcenter.",
        "If two distinct values of $t$ gave the same circumcenter, its coordinates would be constant. We would then have $d=0$ for every pair of vertical lines, so the tangency equation would force the radius to be constant too.",
        "Move $\\ell$ far enough and the perpendicular to $BC$ at $\\ell\\cap BC$ will miss the fixed circumcircle. This is impossible because the perpendicular passes through two vertices of the triangle. Thus the circles are distinct and tangent."
      ]
    },
    "linkOnly": true
  },
  "22G6": {
    "url": "https://www.imo-official.org/assets/documents/problems/2022/IMO2022SL.pdf#page=8",
    "ja": {
      "title": "直線 $PQ$ が必ず通る点",
      "python": [
        "直線 $PQ$ がいつも同じ点を通るなら、二通りの配置で $PQ$ を引けば、その交点が求める定点である。$AB=AC$ のときは対称性から直線 $PQ$ は常に $AH$ と一致するので、以下では $AB\\ne AC$ とする。",
        "$J=k\\cap\\ell$ とおく。$J$ が線分 $AH$ 上にあるという条件を利用して、$J$ から $P$ を求めよう。",
        "直線 $BJ$ に関して $C$ と対称な点を $U$、直線 $CJ$ に関して $B$ と対称な点を $V$ とする。$BJ,CJ$ はそれぞれ $\\angle PBC,\\angle PCB$ の二等分線だから、$P=BU\\cap CV$ である。あとは問題文どおりに $E,F,Q$ を作図する。",
        "$J$ の位置を二つ選んで $J_1,J_2$ とし、対応する点をそれぞれ $P_1,Q_1$ と $P_2,Q_2$ とする。図の二本の破線は直線 $P_1Q_1,P_2Q_2$ である。",
        "二本の破線が平行でないことを確認する。$H=0,\\ A=ai,\\ B=-b,\\ C=c,\\ J=ti$ とおく（$a,b,c,t>0$）。交点 $P,Q$ の座標から、$$\\frac{bc-t^2}{t^2}(P-Q)=b-c+2i\\frac{bc+at}{a+t}.$$右辺の実部は $b-c\\ne0$ で一定である。$\\angle BAC<90^\\circ$ より $a^2>bc$ なので、虚部は $t$ とともに増加する。したがって $J_1,J_2$ に対応する二直線の向きは異なる。",
        "二本の破線の交点を $Z$ とする。$J_1,J_2$ は固定したまま $J$ を動かし、二本の破線と青い直線 $PQ$ が一点で交わることを Mr.ComplexBash で確かめる。"
      ],
      "finish": [
        "二本の破線の交点は $Z$ だけなので、直線 $PQ$ は常に定点 $Z$ を通る。"
      ]
    },
    "en": {
      "title": "A fixed point on the moving line $PQ$",
      "python": [
        "If every line $PQ$ passes through a fixed point, we can find it by intersecting the lines from two different configurations. When $AB=AC$, symmetry forces $PQ$ to coincide with $AH$. Assume $AB\\ne AC$.",
        "Let $J=k\\cap\\ell$. Since $J$ must lie on the segment $AH$, choose $J$ first and construct $P$ from it.",
        "Reflect $C$ across $BJ$ to obtain $U$, and $B$ across $CJ$ to obtain $V$. Since $BJ$ and $CJ$ bisect $\\angle PBC$ and $\\angle PCB$, respectively, $P=BU\\cap CV$. Construct $E,F,Q$ as in the problem.",
        "Fix two distinct positions $J_1,J_2$ of $J$, giving the pairs $P_1,Q_1$ and $P_2,Q_2$, respectively. The dashed lines are $P_1Q_1$ and $P_2Q_2$.",
        "To see why the dashed lines are not parallel, set $H=0,\\ A=ai,\\ B=-b,\\ C=c,\\ J=ti$ with $a,b,c,t>0$. Computing the coordinates of $P,Q$ gives$$\\frac{bc-t^2}{t^2}(P-Q)=b-c+2i\\frac{bc+at}{a+t}.$$The real part is the nonzero constant $b-c$. Since $\\angle BAC<90^\\circ$, we have $a^2>bc$, so the imaginary part increases strictly with $t$. Thus the two dashed lines have different directions.",
        "Let $Z$ be the intersection of the dashed lines. Keeping $J_1,J_2$ fixed while $J$ varies, we use Mr.ComplexBash to verify that the two dashed lines and the blue line $PQ$ are concurrent."
      ],
      "finish": [
        "Since the dashed lines meet only at $Z$, every line $PQ$ passes through $Z$."
      ]
    },
    "linkOnly": true
  },
  "22G7": {
    "url": "https://www.imo-official.org/assets/documents/problems/2022/IMO2022SL.pdf#page=8",
    "ja": {
      "title": "二つの三角形に共通の垂心と二円の中心",
      "python": [
        "二つの三角形の垂心が一致するという条件から、頂点 $C'$ を求めよう。共通の外接円 $\\omega$ を単位円とし、中心 $K$ を原点とする。",
        "まず、三角形 $ABC$ の垂心は $H=A+B+C$ と書ける。実際、$B+C$ と $B-C$ の内積は $|B|^2-|C|^2=0$ だから、点 $A+B+C$ は $A$ から $BC$ に下ろした垂線上にある。$B,C$ からの垂線についても同様である。",
        "三角形 $A'B'C'$ にも垂心の公式を使うと、$H=A'+B'+C'$ である。図を回転して $A'=1$ とし、単位円上に $B'$ をとれば、$$C'=H-A'-B'.$$この式だけでは $C'$ が単位円上にあるとは限らないので、$|C'|^2=1$ を仮定する。",
        "三直線 $AA',BB',CC'$ が作る三角形の頂点を $U,V,W$ とし、三角形 $UVW$ の外心 $L$ を求める。",
        "$K=0$ だから、$L\\overline H$ の虚部は三点 $K,H,L$ が定める符号付き面積の $2$ 倍である。そこで、三点の共線性を示すために、Mr.ComplexBash で $L\\overline H$ が実数であることを確かめる。"
      ],
      "finish": [
        "以上の計算から、三点 $K,L,H$ は一直線上にある。"
      ]
    },
    "en": {
      "title": "A common orthocenter and two circumcenters",
      "python": [
        "To find $C'$, use the fact that the triangles share an orthocenter. Take $\\omega$ as the unit circle with center $K$ at the origin.",
        "The orthocenter of $ABC$ is $H=A+B+C$. Indeed, the dot product of $B+C$ and $B-C$ is $|B|^2-|C|^2=0$. Thus $A+B+C$ lies on the perpendicular from $A$ to $BC$. The same argument works at $B$ and $C$.",
        "Applying the orthocenter formula to $A'B'C'$ gives $H=A'+B'+C'$. Rotate the figure so that $A'=1$ and choose $B'$ on the unit circle. Then$$C'=H-A'-B'.$$This formula alone does not put $C'$ on the unit circle, so we impose $|C'|^2=1$.",
        "Let $U,V,W$ be the pairwise intersections of $AA',BB',CC'$ and construct the circumcenter $L$ of $UVW$.",
        "Since $K=0$, the imaginary part of $L\\overline H$ is twice the signed area of $KHL$. To prove that $K,L,H$ are collinear, we therefore use Mr.ComplexBash to verify that $L\\overline H$ is real."
      ],
      "finish": [
        "The calculation shows that $K,L,H$ are collinear."
      ]
    },
    "linkOnly": true
  },
  "22G8": {
    "url": "https://www.imo-official.org/assets/documents/problems/2022/IMO2022SL.pdf#page=8",
    "ja": {
      "title": "四角形の内接円と三本の角の二等分線",
      "python": [
        "三角形 $ABC,A'B'C'$ の内心をそれぞれ $I,I'$ とする。四角形 $XBYB'$ に内接円があれば、中心は $X,B$ における内角の二等分線の交点にある。そこで $\\angle BXB'$ の二等分線と直線 $BI$ の交点を $J$ とする。",
        "$BI$ は $\\angle XBY$ を二等分するから、$J$ は三辺 $XB,BY,XB'$ から等距離にある。あとは $J$ が $\\angle XB'Y$ の二等分線 $B'I'$ 上にあることを示せばよい。",
        "直線 $AC,A'C'$ の交点を $S$ とする。二つの内接円はともに $AC,A'C'$ に接する。辺 $BC$ との接点は $\\angle A'SC$ の内部に、辺 $B'C'$ との接点は対頂角 $\\angle ASC'$ の内部にある。どちらの円も二直線 $AC,A'C'$ を横切らないので、中心 $I,I'$ もそれぞれの接点と同じ角の内部にある。したがって $I,I'$ は二つの対頂角を二等分する同一直線上にある。",
        "外接円を単位円とする。弧の中点は、弦に垂直で弧の側を向く単位ベクトルを表す。角の両辺にそれぞれ垂直な内向きの単位ベクトルを足すと、対称性から内角の二等分線の方向が得られる。",
        "$B'$ を含む弧 $AB$ の中点を $U$、$B$ を含む弧 $A'B'$ の中点を $V$ とする。$\\angle BXB'$ の二等分線の方向は $U+V$ なので、$P=X+U+V$ とおき、$J=XP\\cap BI$ とする。",
        "$B$ を含む弧 $AC,A'C'$ の中点をそれぞれ $M,N$ とする。$\\angle A'SC$ の二等分線の方向は $M+N$ なので、$I-I'$ は $M+N$ の実数倍である。そこで、次の式を「assume」で仮定する。$$\\operatorname{Im}\\!\\left(\\frac{I-I'}{M+N}\\right)=0.$$",
        "最後に、三点 $B',I',J$ の共線性を次の式で表し、「prove」で確かめる。$$\\frac{J-B'}{I'-B'}\\in\\mathbb R.$$"
      ],
      "finish": [
        "$J$ は四辺から等距離にあるので、$J$ を中心とする円が四角形 $XBYB'$ に内接する。"
      ]
    },
    "en": {
      "title": "An incircle and three angle bisectors",
      "python": [
        "Let $I,I'$ be the incenters of $ABC,A'B'C'$, respectively. An incircle of $XBYB'$ must have its center at the intersection of the internal angle bisectors at $X$ and $B$. Let $J$ be the point where the bisector of $\\angle BXB'$ meets $BI$.",
        "Since $BI$ bisects $\\angle XBY$, the point $J$ is equidistant from $XB,BY,XB'$. It remains to show that $J$ lies on $B'I'$, the bisector of $\\angle XB'Y$.",
        "Let $S=AC\\cap A'C'$. Both incircles touch $AC$ and $A'C'$. The point of tangency on $BC$ lies inside $\\angle A'SC$, and the one on $B'C'$ lies inside the opposite angle $\\angle ASC'$. Neither circle crosses $AC$ or $A'C'$, so each center is inside the same angle as the corresponding point of tangency. Thus $I,I'$ lie on the line that bisects these two opposite angles.",
        "Take the circumcircle as the unit circle. The midpoint of an arc represents a unit vector perpendicular to its chord and pointing toward the arc. By symmetry, the sum of the inward unit normals to the sides of an angle points along its internal bisector.",
        "Let $U$ be the midpoint of the arc $AB$ containing $B'$ and $V$ the midpoint of the arc $A'B'$ containing $B$. The bisector of $\\angle BXB'$ has direction $U+V$, so set $P=X+U+V$ and construct $J=XP\\cap BI$.",
        "Let $M,N$ be the midpoints of the arcs $AC,A'C'$ containing $B$, respectively. The bisector of $\\angle A'SC$ has direction $M+N$, so $I-I'$ is a real multiple of $M+N$. The “assume” command records this condition as$$\\operatorname{Im}\\!\\left(\\frac{I-I'}{M+N}\\right)=0.$$",
        "Use the “prove” command to check the collinearity of $B',I',J$ by verifying that$$\\frac{J-B'}{I'-B'}\\in\\mathbb R.$$"
      ],
      "finish": [
        "Since $J$ is equidistant from all four sides, it is the center of an incircle of $XBYB'$."
      ]
    },
    "linkOnly": true
  }
};
