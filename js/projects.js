// ─────────────────────────────────────────────────────────────
//  PROJECTS. One object per project; each becomes a numbered,
//  animated section.
//
//  title    one line
//  status   'shipped' | 'in progress' | 'planned'
//  effect   cursor-scramble · proofread · telegram · loupe · overtype ·
//           autocomplete · multi-cursor · swipe · t9 · find-all ·
//           collaborators · live-captions · voice-note · speed-reader ·
//           screen-reader · filament · photocopy · photon · caustics
//  lines    animated summary, a few short lines
//  big      1–3 word headline in capitals
//  details  plain, non-animated bullet points (claims and numbers)
//  links    { paper, repo, x, blog }. Leave '' and the link is hidden.
//  image    path to a real hero image or graph; '' renders nothing
// ─────────────────────────────────────────────────────────────

export const projects = [
    {
        title: 'What green contexts leave shared',
        status: 'in progress',
        effect: 'loupe',
        lines: [
            'A preprint on cross-partition interference',
            'between Llama-3-8B kernels on an NVIDIA H100 SXM.',
            'arXiv submission planned for early December 2026.',
        ],
        big: 'WHAT STAYS SHARED',
        details: [
            'Setup: two nodes of a shared cluster, H100 SXM. Green contexts split the SMs (40 / 92). The kernels are cuBLAS calls at Llama-3-8B prefill and decode shapes.',
            'Method: no profiler counters (they are restricted on the cluster), only CUDA events and device timestamps. Decision rules were committed before the data was read, and results are checked on both nodes.',
            'A single-sequence decode GEMV on 92 SMs slowed a compute-bound prefill GEMM on the other 40 by 0.947 and 0.980 (two nodes), roughly doubling its run time.',
            'After a utilisation correction, the GEMV costs the GEMM 4.85x (gpu01) and 4.73x (gpu02) more than a read-only stream. A neighbour\'s solo bandwidth does not predict the harm.',
            'When HBM saturates, the GEMV holds 67% of the bandwidth where proportional sharing predicts 49%. The stream holds 38% against a predicted 40%.',
            'Timing cuBLASLt candidates alone misranks them next to memory-heavy neighbours. On shape 2, the solo-fastest candidate lost 9.5% (gpu01) and 10.2% (gpu02) next to the decode GEMV.',
            'A counter-free probe ranks candidates by the harm they impose on neighbours (Spearman 0.88–0.95 across both nodes and both victims).',
            'Why the GEMV takes more than its proportional share of bandwidth is open.',
        ],
        links: {
            paper: '', // TODO: arXiv link once live
            repo: '', // TODO: github.com/vmeetx/green-context-interference once public
            x: '', // TODO: X post
        },
        image: '', // TODO: hero graph from the paper
    },
    {
        title: 'cuda-literal-graphs',
        status: 'in progress',
        effect: 'multi-cursor',
        lines: [
            'I assumed CUDA graphs would be actual graphs with lines.',
            'They are dependency DAGs.',
            'So I am building a terminal tool that draws',
            'a captured CUDA graph as a real node-and-edge graph.',
        ],
        big: 'LITERAL GRAPHS',
        details: [
            'Plan: capture with PyTorch, extract nodes and edges, lay out with networkx, draw with matplotlib, and display in the terminal through matplotlib-terminal.',
            'The scope is deliberately small: graph structure plus light perf (eager vs replay time).',
            'Nothing runs yet, so there are no numbers or screenshots. A code-along video is planned.',
        ],
        links: {
            repo: '', // TODO: github.com/vmeetx/cuda-literal-graphs once it has code
            x: '', // TODO: X post
        },
        image: '', // TODO: terminal screenshot once it works
    },
    {
        title: 'Megakernels, rigorously benchmarked',
        status: 'planned',
        effect: 'telegram',
        lines: [
            'Where are megakernels actually useful',
            'compared with CUDA graphs?',
            'No results yet.',
        ],
        big: 'MEGAKERNELS',
        details: [
            'The plan is to benchmark megakernels rigorously against Hazy Research\'s published low-latency Llama-1B megakernel, scrutinise its claims, and work out where megakernels beat CUDA graphs and where they don\'t.',
            'No results or numbers yet. The references below are other people\'s work, not mine.',
        ],
        links: {
            repo: '', // TODO: my repo once it exists
            x: '', // TODO: X post
        },
        refs: [
            ['Hazy Research: Look Ma, No Bubbles!', 'https://hazyresearch.stanford.edu/blog/2025-05-27-no-bubbles'],
            ['HazyResearch/Megakernels', 'https://github.com/HazyResearch/Megakernels'],
            ['msaroufim/megakernels-vs-cuda-graphs', 'https://github.com/msaroufim/megakernels-vs-cuda-graphs'],
        ],
        image: '',
    },
];
