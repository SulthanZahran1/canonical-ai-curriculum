# Lesson 5.1: Linear algebra for shapes

## Why this lesson

Most bugs in neural network code are not deep conceptual errors; they are silent shape and broadcasting mistakes. A missing transpose, a swapped batch and sequence axis, or an accidental broadcast turns an intended `[B, S, d]` matrix multiply into either a runtime crash or, worse, a network that compiles cleanly while mixing unrelated dimensions and refusing to converge.

Reading a machine learning paper or debugging a transformer layer starts with tracking tensor shapes at every single operation. Once every matrix multiply, reshape, transpose, and reduction has explicit dimensions, dense equations turn into ordinary typed dataflows.

## Read

- [Deisenroth, Faisal, and Ong: Mathematics for Machine Learning](https://mml-book.github.io/), Chapters 2 and 3 (linear algebra and analytic geometry).
  Read for: matrix multiplication inner-dimension rules, transposes, dot products, norms, and projections.
- [Parr and Howard: The Matrix Calculus You Need For Deep Learning](https://explained.ai/matrix-calculus/), shape conventions and notation section.
  Read for: row versus column vector conventions and how Jacobian shapes match matrix dimensions during differentiation.

## The mechanism

```text
  Matrix Multiply Rule:   [M, K] @ [K, N]  --->  [M, N]
  Batched MatMul Rule:    [B, H, S, d_h] @ [B, H, d_h, S]  --->  [B, H, S, S]

  Transformer Shape Flow (batch B, seq len S, model dim D, heads H, d_h = D / H):
    Token IDs [B, S] --Embedding E[V, D]--> X [B, S, D]
    Q, K, V = X @ W_q, X @ W_k, X @ W_v  -->  reshape/transpose to [B, H, S, d_h]
    Scores  = (Q @ K^T) / sqrt(d_h)      -->  [B, H, S, S]
    AttnOut = softmax(Scores) @ V        -->  [B, H, S, d_h] -> concat [B, S, D]
    MLP     = act(X @ W_1) @ W_2         -->  [B, S, D] -> [B, S, D_ff] -> [B, S, D]
    Logits  = X_final @ W_out            -->  [B, S, V]  --> scalar Loss []

  Broadcast check: [B, 1] - [B] silently expands to [B, B] (bug!)
```

Every linear layer in deep learning obeys one strict rule: the inner dimensions must match (`[M, K] @ [K, N] -> [M, N]`). Leading dimensions such as batch size `B` and attention head count `H` act as independent slices processed in parallel, so batched matrix multiplication applies the rule to the last two axes only.

In multi-head attention, splitting `D` into `H` heads of size `d_h = D / H` does not change total element count (`B * S * D == B * H * S * d_h`), yet transposing axes `(1, 2)` moves `H` into the batch dimensions so `Q @ K^T` computes an `[S, S]` score matrix per head independently. Dividing by `sqrt(d_h)` keeps dot-product variance near 1 as head dimension grows.

Broadcasting expands a size-1 axis (such as a bias vector `[D]` added to `[B, S, D]`, or a causal mask `[1, 1, S, S]` added to `[B, H, S, S]`). Unintended broadcasting is dangerous: subtracting `[B]` from `[B, 1]` quietly creates a `[B, B]` matrix instead of a `[B]` vector.

Writing the exact symbolic shape next to every line of code or paper equation acts as a manual type checker that catches wrong axes before training begins.

## Do

Write a complete line-by-line shape audit (45 to 60 minutes) for a two-layer transformer language model with concrete hyperparameters (`B = 4`, `S = 128`, `V = 32,000`, `D = 512`, `H = 8`, `D_ff = 2,048`, `L = 2` layers). Every single line must state both the symbolic shape (for example, `[B, S, D]`) and the concrete numeric tuple (for example, `[4, 128, 512]`):

1. Input token IDs, token embedding lookup, and positional addition.
2. Layer 1 and layer 2 multi-head attention (`Q`, `K`, `V` projections, reshapes/transposes, attention scores, softmax weights, value mix, and output projection).
3. Layer 1 and layer 2 multilayer perceptron (MLP) up/down projections, residual adds, final language-modeling head logits, and scalar cross-entropy loss.

Acceptance checks:

1. Every tensor, weight matrix, bias vector, and intermediate activation across embeddings, both transformer blocks, logits, and loss has an explicit symbolic and numeric shape.
2. The audit explicitly verifies the inner-dimension match for every matrix multiply and shows the exact reshape/transpose steps into and out of multi-head attention.
3. The audit computes total parameter count for the embedding table, one transformer block, and the full two-layer model directly from the listed weight shapes.

## Socratic checks

1. Why must the inner dimensions match in `[M, K] @ [K, N]`, and what is the resulting output shape?
2. In multi-head attention, why do we transpose `[B, S, H, d_h]` to `[B, H, S, d_h]` before computing `Q @ K^T`?
3. Using the hyperparameters from your shape audit (`B = 4`, `S = 128`, `H = 8`, `D = 512`), what exact numeric shape does the attention score matrix `Q @ K^T` have, and how many scalar entries does it hold?
4. In `labs/05-gradient-check` (2 inputs, 3 hidden units, 1 output), if you express the weights as matrices `W1` and `W2` for a single column vector input `x` of shape `[2, 1]`, what exact shapes must `W1`, `b1`, `W2`, and `b2` have so `W2 @ tanh(W1 @ x + b1) + b2` produces a `[1, 1]` output?
5. Suppose a developer forgets to squeeze a `[B, 1]` prediction vector before subtracting a `[B]` target vector in a broadcasted array library. What shape does `y_hat - y` silently take, and why does the loss still return a single scalar without crashing?

## Done when

1. Your complete two-layer transformer shape audit and parameter-count check pass all three acceptance checks.
2. You can audit a multi-head attention equation from a paper and write every intermediate shape without looking at notes.
3. Teach-back: explain to a peer how batched matrix multiplication works in attention and how unintended broadcasting creates silent training bugs.

## Next

Continue to [Lesson 5.2: Probability and losses](02-probability-and-losses.md).
