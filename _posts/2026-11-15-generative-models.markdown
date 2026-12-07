---
layout: post
title:  "VAE vs GAN vs Diffusion: Generative Models from Scratch"
date:   2026-11-15
image: /ddpm_fashion.png
categories: Side project
writeup: true
---
Implemented a variational autoencoder, a GAN, and a denoising diffusion model (DDPM) in PyTorch and compared them on MNIST and Fashion-MNIST, including a study of GAN mode collapse and of how the VAE's latent size and KL weight trade sample quality against few-shot classification. On Fashion-MNIST the diffusion model produced the best samples (FID 34.3), ahead of the VAE (66.7) and the GAN (119.3).

## Variational autoencoder

The VAE learns to compress a digit into a small latent vector and rebuild it. Reconstructions are faithful but soft: the model averages over what it is unsure about, so strokes come out slightly blurred.

![VAE reconstructions on MNIST](/images/generative/vae_reconstructions.png)

Sampling the latent space gives new digits. The same latent space can also be used as a feature extractor, and the two goals pull in different directions. Tuning the latent size and the KL weight for few-shot classification (a nearest-neighbour classifier with 10 labelled images per class) took accuracy from 69% on raw pixels to 82% on the latent codes, but the samples from that model are visibly worse: broken strokes and shapes that are not digits.

<div class="post-gallery">
  <figure><img src="/images/generative/vae_generated.png" alt="VAE samples, tuned for sample quality"><figcaption>Tuned for sample quality</figcaption></figure>
  <figure><img src="/images/generative/vae_knn_tuned.png" alt="VAE samples, tuned for few-shot classification"><figcaption>Tuned for few-shot classification</figcaption></figure>
</div>

## GAN and mode collapse

GANs produce sharper samples than the VAE but are much harder to train. Two failure cases show up quickly. With a very small latent space the generator only learns a few digit shapes. With a learning rate that is too high it collapses completely and outputs the same noisy image for every input.

<div class="post-gallery">
  <figure><img src="/images/generative/gan_partial_collapse.png" alt="GAN partial mode collapse: only a few digit shapes"><figcaption>Partial collapse: a few digit shapes</figcaption></figure>
  <figure><img src="/images/generative/gan_total_collapse.png" alt="GAN total mode collapse: every sample identical"><figcaption>Total collapse: every sample identical</figcaption></figure>
</div>

## Diffusion

A diffusion model is trained on a simple task: noise is added to an image step by step until nothing is left, and the network learns to predict the noise that was added.

![DDPM forward process: a digit gradually turned into noise](/images/generative/ddpm_forward.png)

Generation runs the process in reverse, starting from pure noise and denoising a little at each step. After one epoch of training the result is rough and noisy. After ten it lands on clean digits.

![DDPM reverse process after one epoch](/images/generative/ddpm_reverse_epoch0.png)

![DDPM reverse process after ten epochs](/images/generative/ddpm_reverse_epoch9.png)

## Head to head on Fashion-MNIST

I tuned each model on Fashion-MNIST and scored 2,000 generated images with FID (lower is better). The best run of each:

| Model | FID |
|---|---|
| Diffusion | 34.3 |
| VAE | 66.7 |
| GAN | 119.3 |

<div class="post-gallery cols-3">
  <figure><img src="/images/generative/fashion_ddpm.png" alt="Diffusion samples on Fashion-MNIST, FID 34.3"><figcaption>Diffusion · FID 34.3</figcaption></figure>
  <figure><img src="/images/generative/fashion_vae.png" alt="VAE samples on Fashion-MNIST, FID 66.7"><figcaption>VAE · FID 66.7</figcaption></figure>
  <figure><img src="/images/generative/fashion_gan.png" alt="GAN samples on Fashion-MNIST, FID 119.3"><figcaption>GAN · FID 119.3</figcaption></figure>
</div>

## Takeaways

The diffusion model gave the best samples and was the most forgiving to train: more timesteps and more epochs kept improving it (FID 64 → 45 → 34). The VAE was the most stable and the only one with a useful latent space, at the cost of blur; capacity and training time mattered more than anything else (FID 104 → 67). The GAN was the most sensitive to its settings, with FID ranging from 119 to 192 across runs.
