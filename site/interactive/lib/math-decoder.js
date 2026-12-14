export const GROUPS = [
  "Grammar",
  "Sets and logic",
  "Linear algebra",
  "Probability",
  "Calculus",
  "Optimization",
  "Information theory",
  "Neural networks",
  "Transformers",
  "GPU and inference",
];

export const SYMBOLS = [
  // Grammar (5)
  {
    symbol: ":=",
    name: "Defined as",
    group: "Grammar",
    meaning: "Introduces a new symbol on the left by setting it equal to the expression on the right.",
    example: "score := q^T k / sqrt(d_k)",
  },
  {
    symbol: "~=",
    name: "Approximately equal",
    group: "Grammar",
    meaning: "States that two quantities match within a small approximation error, such as dropping higher-order terms.",
    example: "1 - (1 - 0.01)^100 ~= 0.634",
  },
  {
    symbol: "sum_{i=1}^n",
    name: "Summation",
    group: "Grammar",
    meaning: "Adds the indexed expression across every integer i from the lower bound to the upper bound.",
    example: "mean = (1/n) sum_{i=1}^n x_i",
  },
  {
    symbol: "prod_{t=1}^T",
    name: "Product",
    group: "Grammar",
    meaning: "Multiplies the indexed expression across every step t from 1 to T.",
    example: "p(x_1..T) = prod_{t=1}^T p(x_t | x_<t)",
  },
  {
    symbol: "O(g(n))",
    name: "Big-O upper bound",
    group: "Grammar",
    meaning: "Describes how runtime or memory grows at most proportionally to g(n) for large input size n.",
    example: "Full self-attention takes O(T^2 d) compute.",
  },

  // Sets and logic (5)
  {
    symbol: "x in A",
    name: "Set membership",
    group: "Sets and logic",
    meaning: "States that element x belongs to the set A.",
    example: "x in R^d means x is a d-dimensional real vector.",
  },
  {
    symbol: "A subseteq B",
    name: "Subset or equal",
    group: "Sets and logic",
    meaning: "Every element in set A is also contained in set B.",
    example: "Top-k candidate set S subseteq Vocabulary V.",
  },
  {
    symbol: "forall x",
    name: "Universal quantifier",
    group: "Sets and logic",
    meaning: "Asserts that the statement holds for every valid element x in the domain.",
    example: "forall i, p_i >= 0 and sum_i p_i = 1.",
  },
  {
    symbol: "exists x",
    name: "Existential quantifier",
    group: "Sets and logic",
    meaning: "Asserts that at least one element x satisfies the stated condition.",
    example: "exists w* such that grad L(w*) = 0.",
  },
  {
    symbol: "P => Q",
    name: "Logical implication",
    group: "Sets and logic",
    meaning: "Whenever condition P is true, conclusion Q must also be true.",
    example: "lower_bound > baseline => gain clears interval.",
  },

  // Linear algebra (6)
  {
    symbol: "X in R^(B x T x d)",
    name: "Tensor shape declaration",
    group: "Linear algebra",
    meaning: "Specifies the axis lengths of a real-valued array: batch B, sequence length T, and width d.",
    example: "Token embeddings for 8 sequences of 512 tokens: R^(8 x 512 x 4096).",
  },
  {
    symbol: "x^T y",
    name: "Dot product",
    group: "Linear algebra",
    meaning: "Multiplies matching entries of two same-length vectors and sums them into one scalar.",
    example: "q^T k measures alignment between one query and one key.",
  },
  {
    symbol: "A^T",
    name: "Matrix transpose",
    group: "Linear algebra",
    meaning: "Swaps the rows and columns of matrix A so entry (i, j) moves to (j, i).",
    example: "If W is (d_out x d_in), then W^T is (d_in x d_out).",
  },
  {
    symbol: "||x||_2",
    name: "Euclidean (L2) norm",
    group: "Linear algebra",
    meaning: "Measures the length of vector x as the square root of the sum of squared entries.",
    example: "||[3, 4]||_2 = sqrt(9 + 16) = 5.",
  },
  {
    symbol: "x (o) y",
    name: "Hadamard (elementwise) product",
    group: "Linear algebra",
    meaning: "Multiplies two same-shape tensors entry by entry without summing across indices.",
    example: "Gated FFN output: silu(W_1 x) (o) (W_3 x).",
  },
  {
    symbol: "U Sigma V^T",
    name: "Singular value decomposition",
    group: "Linear algebra",
    meaning: "Factors any matrix into orthogonal input/output directions and nonnegative scaling factors.",
    example: "Low-rank adapters approximate weight updates using top singular directions.",
  },

  // Probability (5)
  {
    symbol: "E[X]",
    name: "Expectation",
    group: "Probability",
    meaning: "The probability-weighted average value of random variable X across all outcomes.",
    example: "Expected workflow attempts = (1 - (1 - p)^(r + 1)) / p.",
  },
  {
    symbol: "Var(X)",
    name: "Variance",
    group: "Probability",
    meaning: "The expected squared distance of random variable X from its mean, measuring spread.",
    example: "For n Bernoulli trials, Var(p_hat) = p(1 - p) / n.",
  },
  {
    symbol: "P(A | B)",
    name: "Conditional probability",
    group: "Probability",
    meaning: "The probability of event A given that event B has already occurred.",
    example: "P(next token = y | prompt tokens x_<t).",
  },
  {
    symbol: "X ~ N(mu, sigma^2)",
    name: "Normal distribution draw",
    group: "Probability",
    meaning: "States that random variable X follows a Gaussian distribution with mean mu and variance sigma^2.",
    example: "Weight init: W_ij ~ N(0, 1 / d_in).",
  },
  {
    symbol: "theta_hat_MLE",
    name: "Maximum likelihood estimate",
    group: "Probability",
    meaning: "The parameter value that makes the observed dataset most probable under the model.",
    example: "theta_hat_MLE = argmax_theta sum_i log p_theta(x_i).",
  },

  // Calculus (5)
  {
    symbol: "dL / dtheta",
    name: "Partial derivative",
    group: "Calculus",
    meaning: "Measures how fast scalar loss L changes when one parameter theta moves while others stay fixed.",
    example: "Backprop computes dL / dW_1 for every layer weight.",
  },
  {
    symbol: "grad_theta L",
    name: "Gradient vector",
    group: "Calculus",
    meaning: "Collects every partial derivative of scalar loss L into a vector pointing uphill.",
    example: "Gradient descent steps opposite to grad_theta L.",
  },
  {
    symbol: "(L(x+e) - L(x-e)) / (2e)",
    name: "Central finite difference",
    group: "Calculus",
    meaning: "Approximates a derivative numerically by nudging one scalar input up and down by small e.",
    example: "Lab 05 checks analytical backprop against central differences with e = 1e-5.",
  },
  {
    symbol: "J_f(x)",
    name: "Jacobian matrix",
    group: "Calculus",
    meaning: "Holds all first-order partial derivatives of a vector-valued function f with respect to input x.",
    example: "Reverse-mode autodiff multiplies an upstream vector by J_f(x) without forming it explicitly.",
  },
  {
    symbol: "dz/dx = (dz/dy)(dy/dx)",
    name: "Chain rule",
    group: "Calculus",
    meaning: "Computes the derivative of composed operations by multiplying local derivatives along the path.",
    example: "dL/dz1 = (dL/dh1) * (1 - tanh(z1)^2).",
  },

  // Optimization (5)
  {
    symbol: "argmin_theta L(theta)",
    name: "Argument of the minimum",
    group: "Optimization",
    meaning: "Returns the parameter value theta that achieves the smallest loss, not the loss value itself.",
    example: "Training seeks theta* = argmin_theta empirical_risk(theta).",
  },
  {
    symbol: "eta (lr)",
    name: "Learning rate",
    group: "Optimization",
    meaning: "Scales how far parameters move along the negative gradient on each optimizer step.",
    example: "theta_{t+1} = theta_t - eta * grad L(theta_t).",
  },
  {
    symbol: "m_t = b1 m_{t-1} + (1-b1) g_t",
    name: "Exponential moving momentum",
    group: "Optimization",
    meaning: "Smooths noisy mini-batch gradients by blending past direction with the current gradient.",
    example: "Adam tracks first moment m_t with typical b1 = 0.9.",
  },
  {
    symbol: "lambda ||theta||_2^2",
    name: "L2 weight decay penalty",
    group: "Optimization",
    meaning: "Penalizes large parameter magnitudes to limit overfitting and stabilize training.",
    example: "AdamW applies decoupled weight decay directly to weights.",
  },
  {
    symbol: "clip(g, -c, c)",
    name: "Gradient clipping",
    group: "Optimization",
    meaning: "Caps extreme gradient magnitudes so one outlier batch cannot destabilize weights.",
    example: "Global norm clipping rescales grads when ||g||_2 > 1.0.",
  },

  // Information theory (5)
  {
    symbol: "H(p) = -sum p_i log2 p_i",
    name: "Shannon entropy",
    group: "Information theory",
    meaning: "Measures average uncertainty in bits of a probability distribution; 0 bits means one certain outcome.",
    example: "A fair 4-token distribution has H = 2.00 bits.",
  },
  {
    symbol: "H(p, q) = -sum p_i log q_i",
    name: "Cross-entropy",
    group: "Information theory",
    meaning: "Measures the expected code length when using model probabilities q to predict true distribution p.",
    example: "Next-token training minimizes cross-entropy on the target token.",
  },
  {
    symbol: "D_KL(p || q)",
    name: "KL divergence",
    group: "Information theory",
    meaning: "Measures extra bits lost when distribution q approximates reference distribution p; always >= 0.",
    example: "RL post-training adds beta * D_KL(pi || pi_ref) to stay near the base policy.",
  },
  {
    symbol: "PPL = exp(H)",
    name: "Perplexity",
    group: "Information theory",
    meaning: "Exponentiated average negative log-likelihood; acts as the effective branching factor per token.",
    example: "A cross-entropy of 2.30 nats corresponds to perplexity ~= 10.",
  },
  {
    symbol: "LSE(z) = log sum_i exp(z_i)",
    name: "Log-sum-exp",
    group: "Information theory",
    meaning: "Smooth approximation to max(z) used to normalize logits into log-probabilities stably.",
    example: "Subtract max(z) before exp() to prevent floating-point overflow.",
  },

  // Neural networks (5)
  {
    symbol: "y = Wx + b",
    name: "Affine (linear) layer",
    group: "Neural networks",
    meaning: "Applies a learned matrix multiplication and additive bias offset to an input vector.",
    example: "Projects hidden states from d_model to vocabulary logits.",
  },
  {
    symbol: "softmax(z)_i",
    name: "Softmax normalization",
    group: "Neural networks",
    meaning: "Turns arbitrary real logits into positive probabilities that sum to 1.",
    example: "softmax(z / tau)_i = exp(z_i / tau) / sum_j exp(z_j / tau).",
  },
  {
    symbol: "ReLU(x) = max(0, x)",
    name: "Rectified linear unit",
    group: "Neural networks",
    meaning: "Keeps positive activations unchanged and zeros out negative values to add nonlinearity.",
    example: "Simple MLP hidden activation with derivative 1 for x > 0.",
  },
  {
    symbol: "sigma(z) = 1 / (1 + e^-z)",
    name: "Logistic sigmoid",
    group: "Neural networks",
    meaning: "Squashes any real score into the open interval (0, 1) for binary probabilities or gates.",
    example: "Bradley-Terry preference model: sigma(r(y_w) - r(y_l)).",
  },
  {
    symbol: "x + F(x)",
    name: "Residual connection",
    group: "Neural networks",
    meaning: "Adds a layer's output back to its input so gradients can flow directly across deep blocks.",
    example: "Every transformer attention and FFN sublayer wraps a residual path.",
  },

  // Transformers (5)
  {
    symbol: "softmax(QK^T / sqrt(d_h)) V",
    name: "Scaled dot-product attention",
    group: "Transformers",
    meaning: "Compares queries against keys, scales by sqrt(d_h) for stable variance, and averages values.",
    example: "Dividing by sqrt(128) keeps dot products from saturating softmax.",
  },
  {
    symbol: "M_ij = -inf if j > i",
    name: "Causal attention mask",
    group: "Transformers",
    meaning: "Blocks token position i from attending to future positions j > i during autoregressive generation.",
    example: "Ensures token t only reads context tokens 1..t.",
  },
  {
    symbol: "RMSNorm(x)",
    name: "Root-mean-square normalization",
    group: "Transformers",
    meaning: "Rescales a token vector by its root-mean-square magnitude without subtracting the mean.",
    example: "Used in Llama blocks to stabilize activations with lower overhead than LayerNorm.",
  },
  {
    symbol: "g = H_q / H_kv",
    name: "GQA query-to-KV head ratio",
    group: "Transformers",
    meaning: "Number of query heads sharing each key-value head in grouped-query attention.",
    example: "32 query heads and 8 KV heads give g = 4, cutting KV cache size by 4x.",
  },
  {
    symbol: "tau (temperature)",
    name: "Sampling temperature",
    group: "Transformers",
    meaning: "Divides logits before softmax; values below 1 sharpen peaks and values above 1 flatten them.",
    example: "tau = 0.2 favors the top token; tau = 1.5 spreads probability across tails.",
  },

  // GPU and inference (6)
  {
    symbol: "2 * L * H_kv * d_h * T * B * b",
    name: "KV cache memory formula",
    group: "GPU and inference",
    meaning: "Total bytes needed to hold keys and values (factor 2) across layers, KV heads, dim, context, batch, and precision.",
    example: "32L, 8 KV heads, 128 dim, 8192 ctx, batch 1, FP16 (2 B) = 1.00 GiB.",
  },
  {
    symbol: "I = FLOPs / Bytes",
    name: "Arithmetic intensity",
    group: "GPU and inference",
    meaning: "Ratio of math operations performed per byte moved from GPU memory; decides compute vs memory bound.",
    example: "Batch-1 decode has low I and sits on the memory-bandwidth roof.",
  },
  {
    symbol: "t_decode >= W_bytes / BW",
    name: "Memory-bandwidth decode floor",
    group: "GPU and inference",
    meaning: "Lower bound on time per decode step set by streaming all model weights out of HBM.",
    example: "16 GB weights / 3.35 TB/s H100 HBM ~= 4.78 ms per token step.",
  },
  {
    symbol: "TTFT",
    name: "Time to first token",
    group: "GPU and inference",
    meaning: "End-to-end delay from request arrival until the first generated token leaves the server.",
    example: "Dominated by queue wait plus compute-bound prompt prefill.",
  },
  {
    symbol: "TPOT",
    name: "Time per output token",
    group: "GPU and inference",
    meaning: "Average latency between consecutive generated tokens once decoding starts.",
    example: "20 ms TPOT equals 50 output tokens per second for one stream.",
  },
  {
    symbol: "MFU",
    name: "Model FLOP utilization",
    group: "GPU and inference",
    meaning: "Fraction of theoretical peak GPU FLOPs achieved on useful model math during training or prefill.",
    example: "Sustaining 45% MFU on H100s requires fused kernels and overlapped comms.",
  },
];

export function filterSymbols(query = "", group = "All") {
  const needle = String(query).trim().toLowerCase();
  return SYMBOLS.filter((entry) => {
    if (group && group !== "All" && entry.group !== group) {
      return false;
    }
    if (!needle) {
      return true;
    }
    const haystack = `${entry.symbol} ${entry.name} ${entry.meaning} ${entry.group} ${entry.example}`.toLowerCase();
    return haystack.includes(needle);
  });
}

export function groupSymbols(entries) {
  const byGroup = new Map();
  for (const name of GROUPS) {
    byGroup.set(name, []);
  }
  for (const entry of entries) {
    if (!byGroup.has(entry.group)) {
      byGroup.set(entry.group, []);
    }
    byGroup.get(entry.group).push(entry);
  }
  return Array.from(byGroup.entries()).filter(([, list]) => list.length > 0);
}
