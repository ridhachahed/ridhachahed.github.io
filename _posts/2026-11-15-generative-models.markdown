---
layout: post
title:  "VAE vs GAN vs Diffusion: Generative Models from Scratch"
date:   2026-11-15
image: /ddpm_fashion.png
categories: Side project
---
Implemented a variational autoencoder, a GAN, and a denoising diffusion model (DDPM) in PyTorch and compared them on MNIST and Fashion-MNIST, including a study of GAN mode collapse and of how the VAE's latent size and KL weight trade sample quality against few-shot classification. On Fashion-MNIST the diffusion model produced the best samples (FID 34.3), ahead of the VAE (66.7) and the GAN (119.3).
