---
layout: post
title:  "Warp Scheduling and Tensor Cores in a Cycle-Level GPU Simulator"
date:   2026-06-22
image: /gpu_chips.jpg
categories: Side project
---
Extended the MacSim GPU simulator in C++ with compute and tensor-core execution models, register-dependency tracking, and three warp schedulers: Round-Robin, Greedy-Then-Oldest (GTO), and Cache-Conscious Wavefront Scheduling (CCWS). Compared them on GEMM, CNN, and GPT-2 traces: GTO cuts stall cycles by 42% on a cache-sensitive CNN workload, while on half-precision traces the single 64-cycle tensor unit is the bottleneck and the scheduler matters far less.
