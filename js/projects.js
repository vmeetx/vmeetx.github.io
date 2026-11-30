// ─────────────────────────────────────────────────────────────
//  PROJECTS. One object per project; each becomes a numbered section.
//
//  Layout:  [fullTitle, animated]  [summary + lineage]  [note]  | aside
//
//  title      short name (header + index)
//  status     'shipped' | 'in progress' | 'planned'
//  effect     text effect for the full title (see list below)
//  fullTitle  the full title, split into short lines
//  summary    technically dense: what a reviewer wants to see
//  lineage    one line: what it builds on
//  note       personal: why it was made, the constraints, how
//  links      { paper, repo, x, blog }. '' hides the link.
//  aside      { type: 'pdf' | 'gif', src, href, label }: side preview
//
//  effects: cursor-scramble · proofread · telegram · loupe · overtype ·
//  autocomplete · multi-cursor · swipe · t9 · find-all · collaborators ·
//  live-captions · voice-note · speed-reader · screen-reader ·
//  filament · photocopy · photon · caustics
// ─────────────────────────────────────────────────────────────

export const projects = [
    {
        title: 'What green contexts leave shared',
        status: 'in progress',
        effect: 'loupe',
        fullTitle: [
            'What Green Contexts Leave Shared:',
            'Where Cross-Partition Interference Lives',
            'on an H100, and Which Levers Reduce It',
        ],
        summary:
            'Llama-3-8B cuBLAS prefill and decode kernels on an H100 SXM, split 40 / 92 SMs by green contexts, measured counter-free (CUDA events and %globaltimer, two-clock agreement) under pre-registered rules on two nodes. ' +
            'Against an HBM-streaming neighbour, a batch-1 decode GEMV takes 67% of delivered bandwidth where demand-proportional sharing predicts 52% (a read-only stream: 38% vs 44%; reproduced at 67.1% / 67.2%). ' +
            'Solo bandwidth does not rank harm: under the minimum-traffic correction the GEMV costs a compute-bound prefill GEMM 4.85x / 4.73x the memory slowdown of the stream (raw 13.4x / 14.1x), and the gap stays above 2.0 unless the GEMM moves more than about 1.4–2.2x its minimum traffic. ' +
            'Solo-timed cuBLASLt selection misranks candidates on one shape (solo-fastest loses 9.5% / 10.2%), and a calibrated copy probe ranks the harm candidates impose (Spearman 0.88–0.95). ' +
            'Why the GEMV takes more than its demand share is open.',
        lineage:
            'Lineage: tests three inputs that Mosaic, Nexus and Elvinger et al. take as given (proportional sharing, solo-time kernel selection, partition isolation). The probe is Bubble-Up\'s calibrated-stressor method, moved to a GPU.',
        note: [
            'Serving systems are starting to put prefill and decode on one GPU with green contexts, and the memory side of that split gets taken as given. I wanted to see what the partition actually isolates.',
            'The constraint shaped everything. It\'s a shared university cluster: profiler counters are admin-only, clocks can\'t be locked, and other people\'s processes can sit on the GPU. So no Nsight and no counters, only timers and device timestamps.',
            'Getting a read I\'d trust took more work than the measuring. Every launch is timed on two clocks that have to agree. Decision rules and scorers are committed before the data exists. Every GPU is watched for foreign tenants first. Planted faults have to be caught before any data run, and that caught five harness bugs, plus an earlier one where the compiler had quietly dropped a timing dependency.',
            'A claim counts only if it passes on both nodes. Everything else is labelled one-node or exploratory, and the refuted hypotheses stay in the paper.',
        ],
        links: {
            paper: 'papers/green-contexts-v15b.pdf', // swap for the arXiv link once live
            repo: '', // TODO: github.com/vmeetx/green-context-interference once public
            x: '', // TODO: X post
        },
        aside: {type: 'pdf', src: 'papers/green-contexts-v15b.pdf', label: 'Read the preprint (v15b draft) →'},
    },
    {
        title: 'H100 memory-locality probe',
        status: 'in progress',
        effect: 'find-all',
        fullTitle: ['Near or far:', 'mapping H100 memory locality', 'from timing alone'],
        summary:
            'A pinned-SM, timing-only probe (clock64 around ld.global.cg, no profiler counters) for how an H100 SXM splits physical addresses between the near and far halves of its L2 and DRAM, fitted as a GF(2) XOR address hash. ' +
            'On a clean run: cold-load median 729 cycles on SM 0, L2 repeat hits 271–307 cycles, against DGNA\'s published 728 (remote DRAM) and 295 (local L2), at a locked 1995 MHz across the run. ' +
            'Before any data counts, a SASS gate confirms the timed load and a real consumer sit between the two clock reads, a pre-sweep control aborts if cold and cached reads come out in the wrong order, and a shift test marks the run invalid if mis-paired addresses fit better than the real ones. ' +
            'The full axis matrix and the hash fit are still to run.',
        lineage: 'Lineage: replicates DGNA (arXiv 2607.19922) local/remote latencies on this SKU, timing alone.',
        note: [
            'So I needed the memory partition locality for my interference work. My cache simulator modelled the H100\'s L2 as one flat LRU, but it\'s two partitions across a crossbar, and eviction starts inside a partition before the whole L2 is full. I\'d also assumed eight partitions. It\'s two, so every eviction threshold I\'d computed was off by 4x.',
            'Then I located the eviction cliff with a pointer chase, and the latency results came out different depending on address alignment, because which partition an address lands in is down to NVIDIA\'s undisclosed striping. My first partition probe came back flat: a 2-cycle gap, not two modes. All of this on about four hours of H100 a week, with profiler counters admin-only.',
            'v1 "found" a hash (bit 0 xor bit 1 of the page index) without ever flushing L2. I was super happy. Retracted. v2\'s first build had the compiler delete every timed load. My first threshold, a midpoint, counted far-partition hits as misses. I hate hardware.',
            'So now it tries to catch itself first. A SASS gate fails the build if a timed load disappears, the threshold comes from a valley in the histogram and never a midpoint, and a control that runs backwards aborts the run. Two published hashes for this exact chip (Fan et al. and DGNA) can\'t both be right, and the address-bit-12 flip test is built to pick a winner.',
            'And I was cooked, because this threatened to ruin a lot of things I had built, and honestly some of it was good. Or I thought so then, at least. So in the hours I had left of GPU access I tried to find a load-invariant way to do this, since the cluster gets absolutely HAMMERED at night. I read DGNA and built a timing basis: pin one SM, time one cold load, and sort it by DGNA\'s 295 vs 470-cycle gap.',
        ],
        links: {
            repo: '', // TODO: repo once public
            x: '',
        },
    },
    {
        title: 'cuda-literal-graphs',
        status: 'shipped',
        effect: 'multi-cursor',
        fullTitle: ['cuda-literal-graphs:', 'CUDA graphs that are literally graphs'],
        summary:
            'cgviz captures a PyTorch workload as a CUDA graph and draws its dependency DAG in the terminal with the real kernel names, folding runs of tiny elementwise kernels into one box. A provenance header records streams, GPU, CUDA and cuBLAS versions and the main GEMM shapes. ' +
            'It exposed split-K memsets, tensor-core GEMMs picked over GEMV for 1-token decode, an 8-kernel eager RMSNorm, and that only about a third of a decoder layer\'s kernels are cuBLAS.',
        lineage: 'Lineage: PyTorch\'s captured-graph API for extraction, networkx for layout.',
        note: [
            'I assumed CUDA graphs would be graphs with lines. They\'re dependency DAGs, so I made them literal. Built in spare time at university, on a 3050.',
            'Miku walks the graph. She splits at forks, waits at joins, and walks at one speed everywhere, because the graph stores dependencies, not durations. There\'s no time axis, on purpose.',
            'It ships with saved captures, so it runs on any machine without a GPU.',
        ],
        links: {
            repo: 'https://github.com/vmeetx/cuda-literal-graphs',
            x: '', // TODO: X post
        },
        aside: {type: 'gif', src: 'media/cuda-literal-graphs.gif', href: 'https://github.com/vmeetx/cuda-literal-graphs', label: 'Miku walking a diamond graph →'},
    },
    {
        title: 'Megakernels, rigorously benchmarked',
        status: 'planned',
        effect: 'telegram',
        fullTitle: ['Megakernels, rigorously benchmarked'],
        summary:
            'The question: where are megakernels actually useful compared with CUDA graphs? The plan is to benchmark against Hazy Research\'s published low-latency Llama-1B megakernel and scrutinise its claims.',
        lineage: 'Lineage: Hazy Research\'s "Look Ma, No Bubbles!" megakernel and the megakernels-vs-CUDA-graphs working group.',
        note: ['Planned. No hypotheses, results or numbers yet. The references below are other people\'s work, not mine.'],
        links: {
            repo: '', // TODO: my repo once it exists
            x: '', // TODO: X post
        },
        refs: [
            ['Hazy Research: Look Ma, No Bubbles!', 'https://hazyresearch.stanford.edu/blog/2025-05-27-no-bubbles'],
            ['HazyResearch/Megakernels', 'https://github.com/HazyResearch/Megakernels'],
            ['msaroufim/megakernels-vs-cuda-graphs', 'https://github.com/msaroufim/megakernels-vs-cuda-graphs'],
        ],
    },
];
