---
layout: post
title:  "Writing a Self-Attention Kernel in CUDA"
date:   2026-07-26
image: /attention.jpg
categories: Side project
---
Implemented causal multi-head self-attention twice: first in PyTorch as a reference, then as hand-written CUDA kernels called from Python. This is the baseline that FlashAttention improves on by never materializing the full attention matrix.

Thumbnail: cropped from Zhang et al., Bioinformatics Advances 2023 (CC BY 4.0).
