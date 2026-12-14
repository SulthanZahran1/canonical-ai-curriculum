# Diagnostic placement (five pillars)

Ask these five questions one at a time, in order from easiest to hardest. Do not teach, correct, or hint during the diagnostic. After all five answers are in, place each module from 0 to 5 on the skill map and propose where to start.

1. **[systems-tail | Systems]** A service fans out every user request to 100 independent backend shards and waits for all 100 replies. Each individual shard finishes in 10 ms 99% of the time and takes 500 ms 1% of the time. Roughly what share of user requests will take 500 ms, and why?

2. **[engineering-retrieval | AI Engineering]** Your retrieval-augmented generation (RAG) app retrieves 3 chunks per query and answers a benchmark question wrong. Without changing the language model, what exact offline metrics would you compute first to tell whether retrieval failed or generation failed?

3. **[research-tokenizer | Research]** In byte-pair encoding (BPE), you train a merge list on an English corpus and then encode a new string containing a rare character that never appeared during training. Why does the merge order matter, and what happens to that unseen character?

4. **[inference-kv | Inference]** When serving an 8B-parameter transformer on a single GPU, why does doubling the prompt length double key-value (KV) cache memory rather than quadruple it, and why does batch-1 token decode sit near the GPU memory-bandwidth roofline instead of the FLOPs roofline?

5. **[math-gradients | Math]** You implemented backpropagation by hand for a two-layer neural network with `tanh` hidden units and squared error loss. How do you verify your analytical gradients numerically without relying on an autograd library, and why can choosing `eps = 1e-15` make that check fail even when your derivatives are exact?
