- Input space: $\mathcal{X}$
- Output space: $\mathcal{Y}$
- Hypothesis class: $\mathcal{H}$

Population risk:

$$
R(h)=\mathbb{E}_{(X,Y)\sim P_{XY}}
[\ell(Y,h(X))]
$$

Empirical risk:

$$
\hat R_S(h)=\frac{1}{n}
\sum_{i=1}^{n}\ell(y_i,h(x_i))
$$