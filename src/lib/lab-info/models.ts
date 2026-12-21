import type { LabInfo } from '../lab-types';

export const info: Record<string, LabInfo> = {
  tokenizer: {
    title: 'BPE merge explorer',
    summary:
      'Shows how byte-pair encoding turns characters into tokens by applying a fixed list of six merge rules in order. Each merge joins two neighbouring pieces into one, so the token count falls as rules are applied.',
    howToUse: [
      'Type any text into Input text.',
      'Press Step to apply the next merge rule, or Play to apply them on a timer.',
      'Change Speed to slow down or speed up playback.',
      'Press Reset to go back to plain characters.',
    ],
    whatToNotice: [
      'The default text starts at 17 tokens and shrinks as merges such as "th", "the" and "er" are applied.',
      'Merged tokens get an ID above the Unicode range, while unmerged characters keep their code point as the ID.',
      'A word that contains none of the merge pairs stays split into single characters no matter how many rules run.',
    ],
  },
  attention: {
    title: 'Scaled dot-product attention',
    summary:
      'Computes a three by three attention table from toy query and key vectors, scaled by the square root of the dimension and passed through softmax. Each row shows how one query spreads its attention across the keys.',
    howToUse: [
      'Move the Dot-product multiplier slider to scale the raw scores.',
      'Turn Causal mask on or off.',
      'Read across a row; its values always add up to one.',
    ],
    whatToNotice: [
      'With the causal mask on, Q1 can only attend to K1, so it scores exactly 1.000 there and 0.000 elsewhere.',
      'Raising the multiplier makes each row sharper, pushing most of the weight onto the best-matching key.',
      'Turning the mask off changes the Q1 and Q2 rows but leaves Q3 the same, because the last query could already see every key.',
    ],
  },
  sampling: {
    title: 'Next-token sampling',
    summary:
      'Shows how temperature and top-p reshape a four-token probability distribution before a token is drawn. A seeded random generator makes every draw repeatable.',
    howToUse: [
      'Move the Temperature slider and watch the bars change.',
      'Lower Top-p to cut the least likely tokens from the distribution.',
      'Press Draw token to sample, and Reset seed to replay the same sequence of draws.',
    ],
    whatToNotice: [
      'Low temperature concentrates almost all probability on A; high temperature flattens the four bars.',
      'At Top-p 0.1 only A survives, so every draw returns A whatever the temperature.',
      'After Reset seed, the same settings produce the same samples in the same order.',
    ],
  },
  lifecycle: {
    title: 'Model family and lifecycle',
    summary:
      'Walks through how a model family is trained, what it takes as input, what it produces at inference and a typical application. Comparing families shows that they differ at every stage, not only in output.',
    howToUse: [
      'Pick a family in Model family.',
      'Press Step to move to the next stage, or Play to advance on a timer.',
      'Change Speed for playback and press Reset to start again.',
    ],
    whatToNotice: [
      'A base model outputs a next-token distribution, while an instruction model outputs a generated response.',
      'An embedding model outputs a vector, which is why it suits similarity retrieval rather than chat.',
      'Changing the family resets the walkthrough to the training stage.',
    ],
  },
  selection: {
    title: 'Quality, latency and cost frontier',
    summary:
      'Plots three synthetic models by success rate and latency, then picks the cheapest one that meets both limits. It teaches choosing a model by constraints first and cost second.',
    howToUse: [
      'Set Minimum success rate to the quality you need.',
      'Set Maximum latency to the slowest response you accept.',
      'Read the status line for the lowest-cost candidate that qualifies.',
    ],
    whatToNotice: [
      'At the defaults, Model A wins because it meets both limits and costs the least.',
      'Raising the minimum success rate above 90% rules out Model A and switches the pick to Model B.',
      'Lowering maximum latency below 1200 ms at the same time leaves no feasible candidate.',
    ],
  },
  reasoning: {
    title: 'Reasoning budget and image patches',
    summary:
      'Compares two reasoning settings by cost per successful answer, and shows how image size and patch size set the number of image patches. Both show that a bigger budget is not free.',
    howToUse: [
      'Switch Synthetic reasoning configuration between low and high effort.',
      'Move the Image side length slider.',
      'Choose a value in Patch side and watch the grid.',
    ],
    whatToNotice: [
      'High effort succeeds more often but still costs more per success: USD 0.00750 against USD 0.00333.',
      'Going from 224px to 448px quadruples the patch count, from 196 to 784 at a 16px patch side.',
      'Halving the patch side also roughly quadruples the patch count, since patches are counted along both sides.',
    ],
  },
  kv: {
    title: 'KV cache memory estimator',
    summary:
      'Estimates the memory a KV cache needs for a fixed 32-layer model with 128 dimensions per head. It shows that cache size grows in direct proportion to every one of its inputs.',
    howToUse: [
      'Move Tokens per sequence and Active sequences to set the workload.',
      'Move KV heads and Bytes per element to change the model shape and precision.',
      'Compare the estimated footprint with the 24 GiB budget bar.',
    ],
    whatToNotice: [
      'The defaults use 2.00 GiB; doubling any single slider doubles the estimate.',
      'Long sequences combined with many active sequences push the cache past the 24 GiB budget quickly.',
      'Dropping from 2 bytes to 1 byte per element halves the footprint without changing the workload.',
    ],
  },
  stream: {
    title: 'Streaming event inspector',
    summary:
      'Steps through the events of a streamed response, from request accepted to completed, and shows the partial text so far. It teaches that streamed text is provisional until the completed event arrives.',
    howToUse: [
      'Press Next event to receive the next event.',
      'Press Cancel work to stop the response early.',
      'Turn on Disconnect after first delta, then step again.',
      'Press Reset to start over.',
    ],
    whatToNotice: [
      'Provisional text reads "Hel" after the first delta and "Hello" after the second.',
      'With the disconnect switch on, the state becomes interrupted after the first delta and the text stays at "Hel".',
      'Only the full four events reach the completed state.',
    ],
  },
  schema: {
    title: 'Tool boundary validator',
    summary:
      'Plays the host side of a tool call: it checks a proposed tool name and JSON arguments against a registry with one add function before running it. Anything that does not match is rejected with a reason.',
    howToUse: [
      'Edit Tool name or Arguments JSON.',
      'Press Validate and execute.',
      'Read the result or the rejection reason.',
    ],
    whatToNotice: [
      'The default call returns {"sum":8}.',
      'Any tool name other than add is rejected as an unknown tool.',
      'A decimal, a missing field or an extra field is rejected even when the JSON itself is valid.',
    ],
  },
  batch: {
    title: 'Batch scheduler',
    summary:
      'Simulates a scheduler serving six sequences of different lengths, one token per active sequence per tick. It compares static batching with continuous batching.',
    howToUse: [
      'Set Maximum active sequences.',
      'Turn Continuous batching on or off.',
      'Press Step iteration repeatedly and watch the queued, active and completed counts.',
    ],
    whatToNotice: [
      'At a capacity of 2, continuous batching finishes all six sequences in 10 ticks; without it they take 12.',
      'Without continuous batching, a new batch only starts when every sequence in the current batch has finished.',
      'At a capacity of 1 both modes behave the same, because there is never a free slot to refill early.',
    ],
  },
};
