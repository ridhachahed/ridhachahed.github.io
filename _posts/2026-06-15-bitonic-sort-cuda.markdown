---
layout: post
title:  "Sorting 1.2 Billion Integers per Second: Bitonic Sort in CUDA on an H100"
date:   2026-06-15
image: /bitonic_sort.png
categories: Side project
writeup: true
---
Wrote a parallel bitonic sort in CUDA and tuned it with the Nsight Compute profiler on an NVIDIA H100. Sorting tiles in shared memory cut kernel launches from 300 to 105 and kernel time from 160 ms to 57 ms; preparing and pinning the host output buffer while the GPU sorts then removed the copy-back bottleneck. The final version sorts 100M integers at 1,190 million elements per second, 3.6× faster than the global-memory baseline.

## Why bitonic sort

A bitonic sort is a fixed network of compare-and-swap steps. The steps do not depend on the data, so every run does the same work and no thread ever branches differently from its neighbours. That fits a GPU well.

![Bitonic sorting network for 8 elements](/images/bitonic/fig_network.png)

The network needs a power-of-two length, so other input sizes are padded up to the next power of two and the padding is discarded after the sort.

## Baseline

The baseline runs one kernel per step: 300 launches at 10M elements, 378 at 100M. Each kernel reads and writes the whole array in global memory, so it is limited by memory bandwidth and reuses nothing.

## Sorting in shared memory

The fix is to do as much of the work as possible in shared memory: blocks load a chunk of the array, run every step that fits inside it locally, and only go back to global memory for the steps that reach across chunks. That cut the launch count from 300 to 105 at 10M, dropped global memory traffic from about 405 GB to 164 GB at 100M, and brought kernel time down from 160 ms to 57 ms.

## Hiding the transfer

Once the sort takes only 57 ms, the slow part is copying the 400 MB result back to the host. A pinned buffer copies fast, but allocating it inside the transfer locks 400 MB of fresh memory first. A normal pageable buffer skips that and pays for page faults instead.

![Device-to-host transfer time at 100M for three buffer strategies](/images/bitonic/fig_transfer.png)

The CPU has nothing to do while the GPU sorts, so the host can get the output buffer ready during that time instead of afterwards. The preparation fits under the 57 ms sort, which leaves only a 7 ms copy at the end.

## Results

Sorting in shared memory takes throughput at 100M from 328 to 623 million elements per second by shrinking the kernel. Overlapping the transfer takes it from 623 to 1,190 by removing the copy bottleneck. End to end that is 84 ms, a 3.6× speedup.

![Time breakdown at 100M elements across the three versions](/images/bitonic/fig_breakdown.png)

Profiled at 10M elements, the baseline reaches 65% occupancy and 67% memory throughput. The optimized kernels reach 88.5% and 84.4%. The kernels that work in shared memory run at 92–98%; the passes that still go through global memory sit around 74%, which is expected since all they do is stream the array through one compare-and-swap.

![Achieved occupancy and memory throughput, baseline vs optimized](/images/bitonic/fig_profiler.png)

## Takeaways

Cutting the number of global passes with shared memory gave the big win on the compute side. And getting host memory ready can cost more than the transfer itself, so it is worth doing in parallel with the GPU work.
