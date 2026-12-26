
# Statistical Learning Theory — Basics

## 1. Statistical Learning Problem

- Given a dataset of i.i.d. observations:

  $$
  S = \{(x_i,y_i)\}_{i=1}^{n}
  \sim P_{XY}^{\,n}
  $$

- Input space:

  $$\mathcal{X}$$

- Output / target space:

  $$\mathcal{Y}$$

- Joint probability distribution:

  $$P_{XY} \text{ over } \mathcal{X}\times\mathcal{Y}$$

- Marginal input distribution:

  $$P_X(x)$$

- Conditional output distribution:

  $$P_{Y|X}(y|x)$$

- Learning objective: Find a predictor

  $$\hat f:\mathcal{X}\rightarrow\mathcal{Y}$$

  that performs well on unseen observations drawn from $P_{XY}$.

---

## 2. Hypothesis Class

- A hypothesis is a candidate prediction function:

  $$h:\mathcal{X}\rightarrow\mathcal{Y}$$

- Hypothesis class (model class):

  $$\mathcal{H}
  =
  \{h:\mathcal{X}\rightarrow\mathcal{Y}\}$$

- The learning algorithm searches for a suitable hypothesis within $\mathcal{H}$.

- Examples:

### Linear hypothesis class

$$
\mathcal{H}
=
\{h_w(x)=w^\top x+b:
w\in\mathbb{R}^d,\ b\in\mathbb{R}\}
$$

### Polynomial hypothesis class

$$
\mathcal{H}_k
=
\left\{
h(x)=\sum_{j=0}^{k}w_jx^j
\right\}
$$

- Hypothesis class complexity controls model flexibility.
- A very restricted class may underfit.
- A very flexible class may overfit.

---

## 3. Loss Function

- A loss function quantifies prediction error:

  $$\ell:\mathcal{Y}\times\mathcal{Y}
  \rightarrow \mathbb{R}_{\geq 0}$$

- For prediction $h(x)$ and actual output $y$:

  $$\ell(y,h(x))$$

### Common loss functions

**Squared loss (regression):**

$$
\ell(y,\hat y)=(y-\hat y)^2
$$

**Absolute loss:**

$$
\ell(y,\hat y)=|y-\hat y|
$$

**0-1 loss (classification):**

$$
\ell(y,\hat y)
=
\mathbb{1}[y\neq\hat y]
$$

**Log loss (binary classification):**

$$
\ell(y,p)
=
-y\log p-(1-y)\log(1-p)
$$

where $y\in\{0,1\}$ and $p\in[0,1]$.

---

## 4. Risk Definitions

### 4.1 True Risk / Population Risk

- Expected loss over the true data distribution.

$$
R(h)
=
\mathbb{E}_{(X,Y)\sim P_{XY}}
[\ell(Y,h(X))]
$$

- Also called expected risk or generalization risk.
- Measures expected performance on unseen data.

### 4.2 Empirical Risk

- Average loss over the observed training dataset.

$$
\hat R_S(h)
=
\frac{1}{n}
\sum_{i=1}^{n}
\ell(y_i,h(x_i))
$$

- Also called training error when using 0-1 loss.
- Depends on the sampled training dataset.

### 4.3 Empirical Risk Minimization (ERM)

- Select the hypothesis minimizing empirical risk.

$$
\hat h
=
\underset{h\in\mathcal{H}}{\arg\min}
\ \hat R_S(h)
$$

- ERM attempts to minimize training error.
- Minimizing training error does not necessarily minimize true risk.

### 4.4 Bayes Risk

- Minimum achievable population risk over all measurable predictors.

$$
R^*
=
\inf_{f:\mathcal{X}\rightarrow\mathcal{Y}}
R(f)
$$

- The Bayes predictor achieves this minimum when it exists.
- Represents the irreducible error under the specified distribution, prediction space, and loss function.

---

## 5. Bayes Optimal Predictor

- The Bayes predictor minimizes conditional expected loss independently at each input $x$.

$$
f^*(x)
=
\underset{a\in\mathcal{Y}}{\arg\min}
\ \mathbb{E}[\ell(Y,a)\mid X=x]
$$

### Special cases

**Squared loss:**

$$
f^*(x)=\mathbb{E}[Y\mid X=x]
$$

**Absolute loss:**

$$
f^*(x)=\operatorname{Median}(Y\mid X=x)
$$

**0-1 classification loss:**

$$
f^*(x)
=
\underset{y\in\mathcal{Y}}{\arg\max}
\ P(Y=y\mid X=x)
$$

### Bayes Classification Error

For a finite classification space:

$$
R^*
=
\mathbb{E}_{X}
\left[
1-\max_{y\in\mathcal{Y}}P(Y=y\mid X)
\right]
$$

- It is the minimum possible population classification error.
- Nonzero Bayes error occurs when class labels are uncertain given the input.
- No classifier can achieve lower population 0-1 risk than the Bayes classifier.

---

## 6. Generalization Error

- Generalization error refers to prediction error on unseen data from the underlying distribution.

### Population-risk definition

$$
R(h)
=
\mathbb{E}_{(X,Y)\sim P_{XY}}
[\ell(Y,h(X))]
$$

### Generalization gap

For a hypothesis $h$ and training sample $S$:

$$
\operatorname{GenGap}(h,S)
=
R(h)-\hat R_S(h)
$$

- Positive gap: training risk is lower than population risk.
- Zero gap: empirical and population risks coincide.
- Negative gap: empirical risk exceeds population risk.

### Generalization of a learning algorithm

Since the learned hypothesis depends on the random sample:

$$
\hat h_S=A(S)
$$

The expected generalization gap is:

$$
\mathbb{E}_{S}
\left[
R(\hat h_S)-\hat R_S(\hat h_S)
\right]
$$

- A small generalization gap indicates that training performance is representative of population performance.
- A small training risk alone does not guarantee good generalization.

---

## 7. Decomposition of Error

For squared-loss regression, let:

$$
Y=f^*(X)+\varepsilon
$$

where:

$$
\mathbb{E}[\varepsilon\mid X]=0
$$

and:

$$
\operatorname{Var}(\varepsilon\mid X)=\sigma^2(X)
$$

For a learned predictor $\hat f_S$, the expected prediction error at a fixed input $x$ can be decomposed as:

$$
\begin{aligned}
\mathbb{E}_{S,Y|x}
[(Y-\hat f_S(x))^2]
={}&
\underbrace{
\left(
\mathbb{E}_S[\hat f_S(x)]-f^*(x)
\right)^2
}_{\text{Bias}^2}
\\
&+
\underbrace{
\mathbb{E}_S
\left[
(\hat f_S(x)-\mathbb{E}_S[\hat f_S(x)])^2
\right]
}_{\text{Variance}}
\\
&+
\underbrace{\sigma^2(x)}_{\text{Irreducible noise}}
\end{aligned}
$$

Therefore:

$$
\boxed{
\text{Expected Prediction Error}
=
\text{Bias}^2+\text{Variance}+\text{Noise}
}
$$

### Bias

$$
\operatorname{Bias}(x)
=
\mathbb{E}_S[\hat f_S(x)]-f^*(x)
$$

- Error caused by systematic deviation of the learning procedure's average prediction from the optimal predictor.
- High bias is commonly associated with underfitting.

### Variance

$$
\operatorname{Var}(\hat f_S(x))
=
\mathbb{E}_S
\left[
(\hat f_S(x)-\mathbb{E}_S[\hat f_S(x)])^2
\right]
$$

- Measures sensitivity of predictions to changes in the sampled training dataset.
- High variance is commonly associated with overfitting.

### Irreducible Noise

$$
\sigma^2(x)=\operatorname{Var}(Y\mid X=x)
$$

- Uncertainty in the target that cannot be eliminated by choosing a different predictor under squared loss.

### Bias-Variance Trade-off

- Increasing model complexity often decreases bias.
- Increasing model complexity can increase variance.
- The objective is to balance both to minimize expected prediction error.

---

## 8. Approximation and Estimation Error

The difference between the learned model's risk and Bayes risk can be decomposed.

For a hypothesis class $\mathcal{H}$:

$$
\begin{aligned}
R(\hat h)-R^*
={}&
\underbrace{
\left(
\inf_{h\in\mathcal{H}}R(h)-R^*
\right)
}_{\text{Approximation Error}}
\\
&+
\underbrace{
\left(
R(\hat h)-\inf_{h\in\mathcal{H}}R(h)
\right)
}_{\text{Estimation Error}}
\end{aligned}
$$

### Approximation Error

$$
\inf_{h\in\mathcal{H}}R(h)-R^*
$$

- Measures the limitation of the hypothesis class.
- Even with infinite training data, a restricted class may not represent the Bayes-optimal predictor.

### Estimation Error

$$
R(\hat h)-\inf_{h\in\mathcal{H}}R(h)
$$

- Measures the additional risk from learning using a finite training sample.
- Depends on sample size, algorithm, and hypothesis class.

---

## 9. Spaces Involved in Statistical Learning

| Space | Notation | Meaning |
|---|---|---|
| Input space | $\mathcal{X}$ | All possible feature vectors |
| Output space | $\mathcal{Y}$ | All possible target values |
| Joint space | $\mathcal{X}\times\mathcal{Y}$ | Input-output pairs |
| Distribution space | $P_{XY}$ | Probability distribution over pairs |
| Hypothesis class | $\mathcal{H}$ | Candidate prediction functions |
| Prediction space | $\mathcal{Y}$ | Possible model outputs |
| Loss space | $\mathbb{R}_{\geq 0}$ | Nonnegative loss values |
| Sample space | $(\mathcal{X}\times\mathcal{Y})^n$ | All possible datasets of size $n$ |

### Important mappings

**Predictor:**

$$
h:\mathcal{X}\rightarrow\mathcal{Y}
$$

**Loss:**

$$
\ell:\mathcal{Y}\times\mathcal{Y}
\rightarrow\mathbb{R}_{\geq 0}
$$

**Learning algorithm:**

$$
A:(\mathcal{X}\times\mathcal{Y})^n
\rightarrow\mathcal{H}
$$

**Risk functional:**

$$
R:\mathcal{H}\rightarrow\mathbb{R}_{\geq 0}
$$

**Empirical risk functional:**

$$
\hat R_S:\mathcal{H}\rightarrow\mathbb{R}_{\geq 0}
$$

---

## 10. Key Relationships — Quick Revision

1. Population risk:

   $$
   R(h)=\mathbb{E}[\ell(Y,h(X))]
   $$

2. Empirical risk:

   $$
   \hat R_S(h)=\frac{1}{n}\sum_{i=1}^{n}
   \ell(y_i,h(x_i))
   $$

3. ERM:

   $$
   \hat h=\arg\min_{h\in\mathcal{H}}\hat R_S(h)
   $$

4. Bayes risk:

   $$
   R^*=\inf_f R(f)
   $$

5. Generalization gap:

   $$
   R(h)-\hat R_S(h)
   $$

6. Bayes classifier:

   $$
   f^*(x)=\arg\max_y P(Y=y\mid X=x)
   $$

7. Bias-variance decomposition:

   $$
   \text{MSE}=\text{Bias}^2+\text{Variance}+\text{Noise}
   $$

8. Approximation-estimation decomposition:

   $$
   R(\hat h)-R^*
   =
   \text{Approximation Error}
   +
   \text{Estimation Error}
   $$

9. Fundamental objective:

   $$
   \boxed{
   \text{Find a predictor with low population risk}
   }
   $$
