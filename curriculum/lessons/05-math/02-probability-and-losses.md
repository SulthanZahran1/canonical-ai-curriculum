# Lesson 5.2: Probability and losses

## Why this lesson

Loss functions are not arbitrary formulas picked by trial and error; each standard loss is the negative log-likelihood of a specific probability model. Using squared error where a categorical distribution belongs slows learning to a crawl when logits are confidently wrong, and ignoring numerical overflow in `exp(z)` turns large logits into `NaN` (not a number) midway through training.

Every language model trains on next-token cross-entropy, evaluates perplexity, and samples tokens from a softmax distribution. Connecting probability, expectation, and maximum likelihood estimation (MLE) turns those operations into one unified picture.

## Read

- [Harvard Stat 110: Probability](https://stat110.hsites.harvard.edu/), lectures on expectation, discrete distributions, and conditioning (plus information and cross-entropy concepts).
  Read for: how expected value weights outcomes by probability and why log-probabilities turn independent products into sums.
- [Deisenroth, Faisal, and Ong: Mathematics for Machine Learning](https://mml-book.github.io/), Chapter 6 (probability and distributions).
  Read for: probability mass functions, conditional probability, and expectations.
- [Kevin Murphy: Probabilistic Machine Learning](https://probml.github.io/pml-book/), section on maximum likelihood estimation and cross-entropy loss.
  Read for: why minimizing negative log-likelihood under a categorical model yields cross-entropy, while a Gaussian noise model yields squared error.

## The mechanism

```text
  Logits z = [z_1, ..., z_V]
         |
         v  (log-sum-exp shift: m = max(z) for numerical stability)
  Softmax probability:  p_i = exp(z_i - m) / sum_j exp(z_j - m)
         |
         v  (true class y has one-hot target t_y = 1)
  MLE objective:        maximize  prod_n p_{y_n}
                     <=> minimize  -sum_n log(p_{y_n})   (Cross-Entropy Loss)

  Gradient w.r.t. logits:  dL / dz_i = p_i - t_i
```

Given raw unnormalized scores (logits `z`), softmax maps them onto a valid probability distribution `p` whose entries are positive and sum to 1. Subtracting `m = max(z)` before exponentiating leaves every probability mathematically identical while preventing floating-point overflow when logits grow large.

Under MLE, we choose model parameters that maximize the probability of observing the training targets `y_1, ..., y_N`. Assuming independent samples, the joint likelihood is a product of probabilities. Taking the logarithm turns that product into a sum (preventing floating-point underflow), and negating it turns maximization into minimizing negative log-likelihood: `L = -log(p_y)`.

For a categorical distribution over `V` classes (or `V` vocabulary tokens), negative log-likelihood is exactly cross-entropy between the one-hot target distribution and the predicted softmax distribution. Its gradient with respect to logits collapses to `p - t`, which stays strong whenever the model is confidently wrong (`p_y` near 0 gives gradient near `-1`).

By contrast, applying squared error `0.5 * (p_y - 1)^2` on top of softmax probabilities multiplies the gradient by `p_y * (1 - p_y)`, which vanishes near both `0` and `1` and stalls training when predictions start wrong. Squared error instead arises naturally from MLE under a Gaussian noise assumption for continuous regression targets (as in Lab 05).

## Do

Spend 45 to 60 minutes producing a one-page mathematical derivation paired with a short Python comparison script (standard library only):

1. Derive categorical cross-entropy loss step by step starting from the likelihood of `N` independent observations.
2. Compute both cross-entropy loss and squared error loss on softmax probabilities (plus their gradients with respect to the true-class logit) on `z = [3.0, 1.0, -2.0]` for true class 2 (`t = [0, 0, 1]`, confidently wrong) versus true class 0 (`t = [1, 0, 0]`, confidently right).
3. Write one paragraph comparing the two gradients and explaining when cross-entropy is appropriate versus when squared error is appropriate.

Acceptance checks:

1. Your derivation explicitly shows the product-to-sum log step, the sign flip to negative log-likelihood, and the numerically stable log-sum-exp form.
2. Your Python script outputs exact losses and logit gradients for both cross-entropy and squared error on the confidently wrong case, showing cross-entropy produces a much stronger corrective gradient than squared error.
3. Your closing paragraph ties each loss back to its underlying distribution assumption (categorical versus Gaussian).

## Socratic checks

1. Why does MLE maximize log-likelihood instead of maximizing the raw product of probabilities directly?
2. Why does subtracting `max(z)` from every logit before computing `exp(z)` prevent floating-point overflow without changing the softmax probabilities?
3. On a uniform prediction over a vocabulary of size `V = 32,000` (every token has probability `1 / 32,000`), what approximate natural-log cross-entropy loss do you predict before training starts?
4. In your numerical comparison on `z = [3.0, 1.0, -2.0]` with true class 2 (`p_2` near `0.006`), do you predict the gradient magnitude with respect to `z_2` is larger under cross-entropy or under squared error on softmax probabilities?
5. Why does Lab 05 (`labs/05-gradient-check`) use squared error `0.5 * (y_hat - y)^2` on a linear output rather than cross-entropy?

## Done when

1. Your derivation, numerical Python comparison on confidently wrong logits, and loss-choice explanation pass all three acceptance checks.
2. You can write numerically stable log-softmax and cross-entropy in Python from memory without overflow.
3. Teach-back: explain without notes how cross-entropy comes from maximum likelihood and why squared error stalls on confident classification mistakes.

## Next

Continue to [Lesson 5.3: Matrix calculus and backprop](03-matrix-calculus-and-backprop.md).
