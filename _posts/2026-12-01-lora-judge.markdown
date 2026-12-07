---
layout: post
title:  "LoRA and Order: Harness Search Without a Frontier Judge"
date:   2026-12-01
image: /lora_judge.png
categories: Side project
---
Team project asking whether a small open-weight model can replace a frontier LLM as the judge in agent harness search. We distill Claude Sonnet 4.6's per-criterion pass/fail verdicts on Harvey's Legal Agent Benchmark into Qwen3-0.6B with LoRA fine-tuning, and ablate rank, learning rate, optimizer, schedule, loss, and the number of training tasks. In early validation runs, fine-tuning lifts balanced accuracy on unseen legal tasks from 0.66 to 0.86.
