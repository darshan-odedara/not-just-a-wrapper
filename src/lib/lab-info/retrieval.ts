import type { LabInfo } from '../lab-types';

export const info: Record<string, LabInfo> = {
  vector: {
    title: '3D unit vectors',
    summary:
      'Two unit vectors drawn in 3D, with their cosine similarity and the distance between their tips. It shows that similarity depends only on the angle between vectors, not on how you look at them.',
    howToUse: [
      'Move the Angle slider to open or close the gap between the two coloured vectors.',
      'Move the View yaw slider to turn the camera around the vertical axis.',
      'Read the Cosine and Distance figures under the drawing after each change.',
    ],
    whatToNotice: [
      'At 90 degrees the cosine is 0 and the distance is 1.414; at 180 degrees the cosine is -1 and the distance reaches 2.',
      'Turning View yaw reshapes the drawing but never changes the cosine or the distance.',
      'Cosine and distance move together: for unit vectors, distance is the square root of 2 minus twice the cosine.',
    ],
  },
  ingest: {
    title: 'Document version and visibility',
    summary:
      'One indexed record from a returns policy, with a version selector and an access switch. It shows that retrieval should only return the active version that the caller is allowed to see.',
    howToUse: [
      'Pick v1, v2 or Deleted in Active document version.',
      'Turn Caller has access on and off.',
      'Read the status line under the source reference.',
    ],
    whatToNotice: [
      'Switching to v2 changes the indexed answer from 30 days to 21 days, with the same source reference.',
      'Choosing Deleted, or removing access, gives No eligible record instead of a stale or private answer.',
    ],
  },
  chunk: {
    title: 'Chunk size and overlap',
    summary:
      'A three-sentence returns policy split into fixed-size chunks of words. It shows how chunk size and overlap decide where text is cut and how much is stored twice.',
    howToUse: [
      'Move Chunk size (toy word units) to set how many words each chunk holds.',
      'Move Overlap to repeat words from the end of one chunk at the start of the next.',
      'Read each chunk and its offset, then the Chunks and Duplicated units figures.',
    ],
    whatToNotice: [
      'At size 6 with overlap 0, "Final sale products cannot" and "be returned" land in different chunks, so neither chunk holds the whole exception.',
      'The default overlap of 2 keeps that sentence whole but stores 8 words twice across 5 chunks.',
      'Overlap can never reach the chunk size; shrinking the size pulls the overlap down with it.',
    ],
  },
  rank: {
    title: 'BM25 for an exact identifier',
    summary:
      'A four-document corpus scored with BM25 for the identifier E_42. It shows how term frequency saturates and how long documents are penalised against the corpus mean length.',
    howToUse: [
      'Move Occurrences in document 4 to repeat E_42 in document 4, which also makes it longer.',
      'Move Saturation k1 to control how fast extra occurrences stop adding score.',
      'Move Length weight b to control how much document length counts against a match.',
    ],
    whatToNotice: [
      'With the defaults, the short document 1 outranks document 4; at 3 occurrences document 4 takes the lead.',
      'Setting Length weight b to 0 removes the length penalty, so document 4 wins even at 2 occurrences.',
      'Adding occurrences to document 4 raises the mean length, which also lifts the score of document 1.',
    ],
  },
  ann: {
    title: 'Candidate search breadth',
    summary:
      'A toy approximate nearest neighbour search that visits candidates in a fixed order. It shows that a narrow search can miss true neighbours that an exact search would find.',
    howToUse: [
      'Move Visited candidates to change how many points the search inspects.',
      'Watch which candidates get a check mark.',
      'Read how many of the three exact neighbours were discovered.',
    ],
    whatToNotice: [
      'At the default of 3 visits only A is found, so 1 of 3 exact neighbours.',
      'All three exact neighbours appear only once 5 candidates are visited.',
    ],
  },
  fusion: {
    title: 'Reciprocal rank fusion',
    summary:
      'A lexical ranking and a dense ranking of the same five documents merged with reciprocal rank fusion. It shows that fusion rewards documents that rank well in both lists, using only positions, not raw scores.',
    howToUse: [
      'Compare the Lexical ranking and Dense fixture columns.',
      'Move Ranking constant from 1 to 100.',
      'Read the fused score for each document in the RRF result column.',
    ],
    whatToNotice: [
      'A and B tie at the top because each is first in one list and second in the other.',
      'D sits fourth in both lists yet ends last, below C and E, which are each high in one list.',
      'A small constant spreads the scores far apart; a large constant flattens them without changing this order.',
    ],
  },
  rag: {
    title: 'Retrieve authorized source records',
    summary:
      'Keyword retrieval over five policy records with an access check applied before ranking. It shows that permissions must filter the candidate set, and how that changes precision and recall.',
    howToUse: [
      'Type search words in Query and watch the ranked records.',
      'Turn Expand with final, sale, order on to add those terms to the query.',
      'Move Top k to change how many results are kept and scored.',
      'Turn Allow access to document B before ranking off to remove B from the candidates.',
    ],
    whatToNotice: [
      'With the query "final", B is the only match; removing access to B leaves No matching records.',
      'A query with no matches scores Precision 0.00, because empty result slots count as misses.',
      'Removing access to B drops the number of relevant records from 3 to 2, so recall is measured against what the caller may see.',
    ],
  },
  query: {
    title: 'Query expansion',
    summary:
      'Keyword retrieval over five policy records where you can add expansion terms to the query. It shows how expansion can pull in relevant records that the original words miss.',
    howToUse: [
      'Edit the words in Query and watch the ranked records.',
      'Turn Expand with final, sale, order on and off.',
      'Move Top k and compare the metrics.',
    ],
    whatToNotice: [
      'With "return days" and top 3, the irrelevant shipping record C takes a slot, so precision is 0.67.',
      'Expansion lifts B to first place and brings in D, raising precision, recall and nDCG at 3 to 1.00.',
    ],
  },
  metrics: {
    title: 'Retrieval metric calculator',
    summary:
      'Keyword retrieval over five policy records, scored with precision, recall, reciprocal rank and nDCG at k. It shows what each metric rewards when the same results are ranked differently.',
    howToUse: [
      'Edit the words in Query to change which records match and in what order.',
      'Move Top k from 1 to 5.',
      'Turn Expand with final, sale, order on to change the ranking.',
    ],
    whatToNotice: [
      'Reciprocal rank only cares about the first relevant result, so it stays 1.00 while precision moves.',
      'nDCG drops when a relevant record is ranked below an irrelevant one, even if the same records are found.',
      'Raising Top k beyond the number of matches lowers precision, because empty slots count as misses.',
    ],
  },
  ground: {
    title: 'Evidence-to-claim verification',
    summary:
      'Two source sentences and a generated claim to check against them. It shows the three outcomes of grounding: supported, contradicted, or not supported by the evidence.',
    howToUse: [
      'Read Source A and Source B.',
      'Pick a sentence in Generated claim.',
      'Read the verdict under the selector.',
    ],
    whatToNotice: [
      'Widening "standard products" to "all products" turns a supported claim into one contradicted by source B.',
      'The free shipping claim is not contradicted, but nothing in the sources supports it either.',
    ],
  },
  graph: {
    title: 'Relationship traversal',
    summary:
      'A chain of linked entities from a service to customer data. It shows that answering some questions needs several hops through a graph, and that a shallow traversal stops short.',
    howToUse: [
      'Move Traversal depth from 0 to 3.',
      'Watch which entities in the chain light up.',
      'Read the status line for where the traversal stops.',
    ],
    whatToNotice: [
      'Each step of depth reaches one more entity in the chain.',
      'Only depth 3 reaches customer data, through three evidence-backed edges.',
    ],
  },
};
