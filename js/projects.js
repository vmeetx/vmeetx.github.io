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
            'A preprint on where cross-partition interference lives',
            'between Llama-3-8B kernels on an NVIDIA H100 SXM,',
            'and which levers reduce it. arXiv planned for December 2026.',
        ],
        big: 'WHAT STAYS SHARED',
        details: [
            'Setup: two nodes of a shared cluster, H100 SXM. Green contexts split the SMs (40 / 92). The kernels are cuBLAS calls at Llama-3-8B prefill and decode shapes.',
            'Method: no profiler counters (they are restricted on the cluster), only CUDA events and device timestamps. Decision rules are committed before the data is collected, and a claim counts only if it passes on both nodes.',
            'Against an HBM-streaming neighbour, a single-sequence decode GEMV took 67% of the delivered bandwidth on both nodes, where demand-proportional sharing predicts 52%. A read-only stream took 38% against 44%. A fresh run at the current build reproduced the share (67.1% and 67.2%).',
            'Solo bandwidth does not rank a neighbour\x27s harm. Under the scorer\x27s minimum-traffic correction, the GEMV cost a compute-bound prefill GEMM 4.85x (gpu01) and 4.73x (gpu02) more memory slowdown than the stream (raw 13.4x and 14.1x). The corrected gap stays above 2.0 unless the GEMM moves more than about 1.4–2.2x its minimum traffic.',
            'Timing cuBLASLt candidates alone misranks them next to the GEMV. On one GEMM shape, the solo-fastest candidate lost 9.5% (gpu01) and 10.2% (gpu02).',
            'A counter-free probe ranks GEMM candidates by the harm they impose on real victims (Spearman 0.88–0.95, both nodes).',
            'Why the GEMV takes more than its demand share is open.',
        ],
        links: {
            paper: 'papers/green-contexts-v15.pdf', // swap for the arXiv link once live
            repo: '', // TODO: github.com/vmeetx/green-context-interference once public
            x: '', // TODO: X post
        },
        aside: {type: 'pdf', src: 'papers/green-contexts-v15.pdf', label: 'Read the preprint (v15 draft) →'},
        image: '',
    },
    {
        title: 'cuda-literal-graphs',
        status: 'shipped',
        effect: 'multi-cursor',
        lines: [
            'CUDA graphs aren\x27t graphs, so I built ones that are.',
            'It captures a PyTorch workload as a CUDA graph',
            'and draws it in the terminal with the real kernel names.',
            'Then Miku walks it.',
        ],
        big: 'LITERAL GRAPHS',
        details: [
            'cgviz captures a real PyTorch workload as a CUDA graph and draws the kernels cuBLAS and PyTorch really launch as boxes, in the order the GPU ran them, with runs of tiny elementwise kernels folded into one box. Forks, joins and dependencies are drawn as they are.',
            'Miku splits at forks, waits at joins, and walks at one speed everywhere: the graph stores dependencies, not durations, so there is no time axis.',
            'Every run prints a header: streams seen during capture, the GPU, the CUDA and cuBLAS versions, and the main GEMM shapes.',
            'It ships with saved captures, so you can watch it on any machine without a GPU.',
        ],
        links: {
            repo: 'https://github.com/vmeetx/cuda-literal-graphs',
            x: '', // TODO: X post
        },
        aside: {type: 'gif', src: 'media/cuda-literal-graphs.gif', href: 'https://github.com/vmeetx/cuda-literal-graphs', label: 'Miku walking a diamond graph →'},
        image: '',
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
