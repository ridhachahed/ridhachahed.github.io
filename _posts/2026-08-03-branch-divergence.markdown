---
layout: post
title:  "Detecting Warp Branch Divergence from GPU Assembly"
date:   2026-08-03
image: /cfg.jpg
categories: Side project
---
Implemented a branch-divergence analysis for NVIDIA SASS assembly: the tool lifts SASS to LLVM IR, builds basic blocks and the control-flow graph, and flags the branches where threads of the same warp can take different paths and lose parallelism.
