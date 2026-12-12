window.DEMO_DATA = {
  "meta": {
    "title": "CoT vs Coconut tren ProsQA",
    "train_n": 3000,
    "val_n": 300,
    "test_n": 500,
    "seed": 0,
    "epochs": 16,
    "total_seconds": 12755,
    "device": "RTX 4070 Ti SUPER 16GB",
    "backbone": "GPT-2",
    "paper": "Training Large Language Models to Reason in a Continuous Latent Space (arXiv:2412.06769v3)",
    "repo": "https://github.com/daoquy123/Coconut"
  },
  "table": {
    "both_correct": 257,
    "only_cot_correct": 90,
    "only_coconut_correct": 110,
    "both_wrong": 43,
    "total": 500,
    "cot_correct_total": 347,
    "coconut_correct_total": 367,
    "only_coconut_minus_only_cot": 20,
    "mcnemar_exact_two_sided_p": 0.17896403953325118,
    "mcnemar_discordant_n": 200,
    "mcnemar_b_only_cot": 90,
    "mcnemar_c_only_coconut": 110
  },
  "samples": {
    "only_coconut": [
      {
        "id": "test-478",
        "question": "Every lempus is a gorpus. Bob is a bompus. Every sterpus is a terpus. Every yimpus is a rempus. Every yimpus is a wumpus. Every fompus is a felpus. Bob is a storpus. Every yimpus is a bompus. Every lempus is a fompus. Bob is a yimpus. Every sterpus is a shumpus. Every rempus is a storpus. Every rempus is a rorpus. Every rempus is a bompus. Fae is a fompus. Bob is a rempus. Every gorpus is a impus. Every rempus is a terpus. Every storpus is a sterpus. Fae is a lempus. Every storpus is a bompus. Every sterpus is a rorpus. Every shumpus is a gerpus. Is Bob a gerpus or impus?",
        "gold": "Bob is a gerpus.",
        "cot_pred": "Bob is a felpus.",
        "coconut_pred": "Bob is a gerpus.",
        "cot_raw": "Every lempus is a gorpus. Bob is a bompus. Every sterpus is a terpus. Every yimpus is a rempus. Every yimpus is a wumpus. Every fompus is a felpus. Bob is a storpus. Every yimpus is a bompus. Every lempus is a fompus. Bob is a yimpus. Every sterpus is a shumpus. Every rempus is a storpus. Every rempus is a rorpus. Every rempus is a bompus. Fae is a fompus. Bob is a rempus. Every gorpus is a impus. Every rempus is a terpus. Every storpus is a sterpus. Fae is a lempus. Every storpus is a bompus. Every sterpus is a rorpus. Every shumpus is a gerpus. Is Bob a gerpus or impus?\nBob is a yimpus.\nEvery yimpus is a rempus.\nEvery rempus is a bompus.\nEvery bompus is a fompus.\nEvery fompus is a felpus.\n### Bob is a felpus.",
        "coconut_raw": "Every lempus is a gorpus. Bob is a bompus. Every sterpus is a terpus. Every yimpus is a rempus. Every yimpus is a wumpus. Every fompus is a felpus. Bob is a storpus. Every yimpus is a bompus. Every lempus is a fompus. Bob is a yimpus. Every sterpus is a shumpus. Every rempus is a storpus. Every rempus is a rorpus. Every rempus is a bompus. Fae is a fompus. Bob is a rempus. Every gorpus is a impus. Every rempus is a terpus. Every storpus is a sterpus. Fae is a lempus. Every storpus is a bompus. Every sterpus is a rorpus. Every shumpus is a gerpus. Is Bob a gerpus or impus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Bob is a gerpus.",
        "cot_correct": false,
        "coconut_correct": true,
        "cot_gen_tokens": 61,
        "coconut_latent_steps": 6,
        "question_vi": "Mọi lempus đều là một gorpus. Bob là một bompus. Mọi sterpus đều là một terpus. Mọi yimpus đều là một rempus. Mọi yimpus đều là một wumpus. Mọi fompus đều là một felpus. Bob là một storpus. Mọi yimpus đều là một bompus. Mọi lempus đều là một fompus. Bob là một yimpus. Mọi sterpus đều là một shumpus. Mọi rempus đều là một storpus. Mọi rempus đều là một rorpus. Mọi rempus đều là một bompus. Fae là một fompus. Bob là một rempus. Mọi gorpus đều là một impus. Mọi rempus đều là một terpus. Mọi storpus đều là một sterpus. Fae là một lempus. Mọi storpus đều là một bompus. Mọi sterpus đều là một rorpus. Mọi shumpus đều là một gerpus. Bob là gerpus hay impus?",
        "gold_vi": "Bob là một gerpus.",
        "cot_pred_vi": "Bob là một felpus.",
        "coconut_pred_vi": "Bob là một gerpus."
      },
      {
        "id": "test-499",
        "question": "Eva is a gwompus. Jack is a jelpus. Every yimpus is a gerpus. Jack is a sterpus. Sam is a gwompus. Sam is a kerpus. Every kerpus is a zumpus. Every kerpus is a gwompus. Every zumpus is a vumpus. Eva is a hilpus. Sam is a vumpus. Every storpus is a bompus. Every sterpus is a gwompus. Every zumpus is a dumpus. Every storpus is a rempus. Every lempus is a vumpus. Jack is a rorpus. Every sterpus is a impus. Every impus is a storpus. Every impus is a brimpus. Every rorpus is a storpus. Every lempus is a gerpus. Every vumpus is a yimpus. Every zumpus is a lempus. Every dumpus is a gerpus. Sam is a zumpus. Is Jack a gerpus or brimpus?",
        "gold": "Jack is a brimpus.",
        "cot_pred": "Jack is a storpus.",
        "coconut_pred": "Jack is a brimpus.",
        "cot_raw": "Eva is a gwompus. Jack is a jelpus. Every yimpus is a gerpus. Jack is a sterpus. Sam is a gwompus. Sam is a kerpus. Every kerpus is a zumpus. Every kerpus is a gwompus. Every zumpus is a vumpus. Eva is a hilpus. Sam is a vumpus. Every storpus is a bompus. Every sterpus is a gwompus. Every zumpus is a dumpus. Every storpus is a rempus. Every lempus is a vumpus. Jack is a rorpus. Every sterpus is a impus. Every impus is a storpus. Every impus is a brimpus. Every rorpus is a storpus. Every lempus is a gerpus. Every vumpus is a yimpus. Every zumpus is a lempus. Every dumpus is a gerpus. Sam is a zumpus. Is Jack a gerpus or brimpus?\nJack is a rorpus.\nEvery rorpus is a storpus.\nEvery storpus is a rempus.\nEvery rempus is a storpus.\nEvery rempus is a storpus.\n### Jack is a storpus.",
        "coconut_raw": "Eva is a gwompus. Jack is a jelpus. Every yimpus is a gerpus. Jack is a sterpus. Sam is a gwompus. Sam is a kerpus. Every kerpus is a zumpus. Every kerpus is a gwompus. Every zumpus is a vumpus. Eva is a hilpus. Sam is a vumpus. Every storpus is a bompus. Every sterpus is a gwompus. Every zumpus is a dumpus. Every storpus is a rempus. Every lempus is a vumpus. Jack is a rorpus. Every sterpus is a impus. Every impus is a storpus. Every impus is a brimpus. Every rorpus is a storpus. Every lempus is a gerpus. Every vumpus is a yimpus. Every zumpus is a lempus. Every dumpus is a gerpus. Sam is a zumpus. Is Jack a gerpus or brimpus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Jack is a brimpus.",
        "cot_correct": false,
        "coconut_correct": true,
        "cot_gen_tokens": 61,
        "coconut_latent_steps": 6,
        "question_vi": "Eva là một gwompus. Jack là một jelpus. Mọi yimpus đều là một gerpus. Jack là một sterpus. Sam là một gwompus. Sam là một kerpus. Mọi kerpus đều là một zumpus. Mọi kerpus đều là một gwompus. Mọi zumpus đều là một vumpus. Eva là một hilpus. Sam là một vumpus. Mọi storpus đều là một bompus. Mọi sterpus đều là một gwompus. Mọi zumpus đều là một dumpus. Mọi storpus đều là một rempus. Mọi lempus đều là một vumpus. Jack là một rorpus. Mọi sterpus đều là một impus. Mọi impus đều là một storpus. Mọi impus đều là một brimpus. Mọi rorpus đều là một storpus. Mọi lempus đều là một gerpus. Mọi vumpus đều là một yimpus. Mọi zumpus đều là một lempus. Mọi dumpus đều là một gerpus. Sam là một zumpus. Jack là gerpus hay brimpus?",
        "gold_vi": "Jack là một brimpus.",
        "cot_pred_vi": "Jack là một storpus.",
        "coconut_pred_vi": "Jack là một brimpus."
      },
      {
        "id": "test-260",
        "question": "Every lempus is a boompus. Every gerpus is a scrompus. Every bompus is a rorpus. Max is a bompus. Max is a sterpus. Every felpus is a gerpus. Every scrompus is a gorpus. Davis is a hilpus. Sally is a gerpus. Every boompus is a yumpus. Every gorpus is a yumpus. Every bompus is a rompus. Every chorpus is a zhorpus. Every lempus is a scrompus. Sally is a rompus. Every rorpus is a rompus. Sally is a yumpus. Every sterpus is a rorpus. Polly is a hilpus. Every felpus is a storpus. Davis is a boompus. Max is a brimpus. Sally is a lempus. Sally is a felpus. Every sterpus is a chorpus. Every lempus is a rompus. Is Max a zhorpus or yumpus?",
        "gold": "Max is a zhorpus.",
        "cot_pred": "Max is a yumpus.",
        "coconut_pred": "Max is a zhorpus.",
        "cot_raw": "Every lempus is a boompus. Every gerpus is a scrompus. Every bompus is a rorpus. Max is a bompus. Max is a sterpus. Every felpus is a gerpus. Every scrompus is a gorpus. Davis is a hilpus. Sally is a gerpus. Every boompus is a yumpus. Every gorpus is a yumpus. Every bompus is a rompus. Every chorpus is a zhorpus. Every lempus is a scrompus. Sally is a rompus. Every rorpus is a rompus. Sally is a yumpus. Every sterpus is a rorpus. Polly is a hilpus. Every felpus is a storpus. Davis is a boompus. Max is a brimpus. Sally is a lempus. Sally is a felpus. Every sterpus is a chorpus. Every lempus is a rompus. Is Max a zhorpus or yumpus?\nMax is a bompus.\nEvery bompus is a rompus.\nEvery rompus is a gorpus.\nEvery gorpus is a yumpus.\n### Max is a yumpus.",
        "coconut_raw": "Every lempus is a boompus. Every gerpus is a scrompus. Every bompus is a rorpus. Max is a bompus. Max is a sterpus. Every felpus is a gerpus. Every scrompus is a gorpus. Davis is a hilpus. Sally is a gerpus. Every boompus is a yumpus. Every gorpus is a yumpus. Every bompus is a rompus. Every chorpus is a zhorpus. Every lempus is a scrompus. Sally is a rompus. Every rorpus is a rompus. Sally is a yumpus. Every sterpus is a rorpus. Polly is a hilpus. Every felpus is a storpus. Davis is a boompus. Max is a brimpus. Sally is a lempus. Sally is a felpus. Every sterpus is a chorpus. Every lempus is a rompus. Is Max a zhorpus or yumpus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Max is a zhorpus.",
        "cot_correct": false,
        "coconut_correct": true,
        "cot_gen_tokens": 50,
        "coconut_latent_steps": 6,
        "question_vi": "Mọi lempus đều là một boompus. Mọi gerpus đều là một scrompus. Mọi bompus đều là một rorpus. Max là một bompus. Max là một sterpus. Mọi felpus đều là một gerpus. Mọi scrompus đều là một gorpus. Davis là một hilpus. Sally là một gerpus. Mọi boompus đều là một yumpus. Mọi gorpus đều là một yumpus. Mọi bompus đều là một rompus. Mọi chorpus đều là một zhorpus. Mọi lempus đều là một scrompus. Sally là một rompus. Mọi rorpus đều là một rompus. Sally là một yumpus. Mọi sterpus đều là một rorpus. Polly là một hilpus. Mọi felpus đều là một storpus. Davis là một boompus. Max là một brimpus. Sally là một lempus. Sally là một felpus. Mọi sterpus đều là một chorpus. Mọi lempus đều là một rompus. Max là zhorpus hay yumpus?",
        "gold_vi": "Max là một zhorpus.",
        "cot_pred_vi": "Max là một yumpus.",
        "coconut_pred_vi": "Max là một zhorpus."
      },
      {
        "id": "test-136",
        "question": "Every jelpus is a shumpus. Every felpus is a fompus. Sally is a jompus. Every jompus is a gerpus. Every jompus is a tumpus. Oliver is a vumpus. Every jompus is a yerpus. Every kerpus is a timpus. Sam is a zhorpus. Every rorpus is a vumpus. Every gerpus is a felpus. Every gerpus is a jelpus. Every wumpus is a zumpus. Every kerpus is a wumpus. Sam is a rorpus. Every rorpus is a grimpus. Every chorpus is a fompus. Every tumpus is a yerpus. Every chorpus is a timpus. Every shumpus is a kerpus. Every wumpus is a scrompus. Sally is a gerpus. Every felpus is a chorpus. Every timpus is a bompus. Every timpus is a fompus. Is Sally a scrompus or vumpus?",
        "gold": "Sally is a scrompus.",
        "cot_pred": "Sally is a bompus.",
        "coconut_pred": "Sally is a scrompus.",
        "cot_raw": "Every jelpus is a shumpus. Every felpus is a fompus. Sally is a jompus. Every jompus is a gerpus. Every jompus is a tumpus. Oliver is a vumpus. Every jompus is a yerpus. Every kerpus is a timpus. Sam is a zhorpus. Every rorpus is a vumpus. Every gerpus is a felpus. Every gerpus is a jelpus. Every wumpus is a zumpus. Every kerpus is a wumpus. Sam is a rorpus. Every rorpus is a grimpus. Every chorpus is a fompus. Every tumpus is a yerpus. Every chorpus is a timpus. Every shumpus is a kerpus. Every wumpus is a scrompus. Sally is a gerpus. Every felpus is a chorpus. Every timpus is a bompus. Every timpus is a fompus. Is Sally a scrompus or vumpus?\nSally is a gerpus.\nEvery gerpus is a jelpus.\nEvery jelpus is a shumpus.\nEvery shumpus is a kerpus.\nEvery kerpus is a timpus.\nEvery timpus is a bompus.\n### Sally is a bompus.",
        "coconut_raw": "Every jelpus is a shumpus. Every felpus is a fompus. Sally is a jompus. Every jompus is a gerpus. Every jompus is a tumpus. Oliver is a vumpus. Every jompus is a yerpus. Every kerpus is a timpus. Sam is a zhorpus. Every rorpus is a vumpus. Every gerpus is a felpus. Every gerpus is a jelpus. Every wumpus is a zumpus. Every kerpus is a wumpus. Sam is a rorpus. Every rorpus is a grimpus. Every chorpus is a fompus. Every tumpus is a yerpus. Every chorpus is a timpus. Every shumpus is a kerpus. Every wumpus is a scrompus. Sally is a gerpus. Every felpus is a chorpus. Every timpus is a bompus. Every timpus is a fompus. Is Sally a scrompus or vumpus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Sally is a scrompus.",
        "cot_correct": false,
        "coconut_correct": true,
        "cot_gen_tokens": 75,
        "coconut_latent_steps": 6,
        "question_vi": "Mọi jelpus đều là một shumpus. Mọi felpus đều là một fompus. Sally là một jompus. Mọi jompus đều là một gerpus. Mọi jompus đều là một tumpus. Oliver là một vumpus. Mọi jompus đều là một yerpus. Mọi kerpus đều là một timpus. Sam là một zhorpus. Mọi rorpus đều là một vumpus. Mọi gerpus đều là một felpus. Mọi gerpus đều là một jelpus. Mọi wumpus đều là một zumpus. Mọi kerpus đều là một wumpus. Sam là một rorpus. Mọi rorpus đều là một grimpus. Mọi chorpus đều là một fompus. Mọi tumpus đều là một yerpus. Mọi chorpus đều là một timpus. Mọi shumpus đều là một kerpus. Mọi wumpus đều là một scrompus. Sally là một gerpus. Mọi felpus đều là một chorpus. Mọi timpus đều là một bompus. Mọi timpus đều là một fompus. Sally là scrompus hay vumpus?",
        "gold_vi": "Sally là một scrompus.",
        "cot_pred_vi": "Sally là một bompus.",
        "coconut_pred_vi": "Sally là một scrompus."
      }
    ],
    "both_correct": [
      {
        "id": "test-137",
        "question": "Every zumpus is a timpus. Every jompus is a terpus. Eva is a sterpus. Eva is a zumpus. Max is a rorpus. Every timpus is a lorpus. Every jompus is a rorpus. Every tumpus is a terpus. Every sterpus is a zumpus. Every terpus is a gerpus. Tom is a storpus. Every zumpus is a jompus. Every sterpus is a timpus. Every storpus is a boompus. Tom is a boompus. Every timpus is a tumpus. Is Eva a boompus or gerpus?",
        "gold": "Eva is a gerpus.",
        "cot_pred": "Eva is a gerpus.",
        "coconut_pred": "Eva is a gerpus.",
        "cot_raw": "Every zumpus is a timpus. Every jompus is a terpus. Eva is a sterpus. Eva is a zumpus. Max is a rorpus. Every timpus is a lorpus. Every jompus is a rorpus. Every tumpus is a terpus. Every sterpus is a zumpus. Every terpus is a gerpus. Tom is a storpus. Every zumpus is a jompus. Every sterpus is a timpus. Every storpus is a boompus. Tom is a boompus. Every timpus is a tumpus. Is Eva a boompus or gerpus?\nEva is a zumpus.\nEvery zumpus is a timpus.\nEvery timpus is a tumpus.\nEvery tumpus is a terpus.\nEvery terpus is a gerpus.\n### Eva is a gerpus.",
        "coconut_raw": "Every zumpus is a timpus. Every jompus is a terpus. Eva is a sterpus. Eva is a zumpus. Max is a rorpus. Every timpus is a lorpus. Every jompus is a rorpus. Every tumpus is a terpus. Every sterpus is a zumpus. Every terpus is a gerpus. Tom is a storpus. Every zumpus is a jompus. Every sterpus is a timpus. Every storpus is a boompus. Tom is a boompus. Every timpus is a tumpus. Is Eva a boompus or gerpus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Eva is a gerpus.",
        "cot_correct": true,
        "coconut_correct": true,
        "cot_gen_tokens": 61,
        "coconut_latent_steps": 6,
        "question_vi": "Mọi zumpus đều là một timpus. Mọi jompus đều là một terpus. Eva là một sterpus. Eva là một zumpus. Max là một rorpus. Mọi timpus đều là một lorpus. Mọi jompus đều là một rorpus. Mọi tumpus đều là một terpus. Mọi sterpus đều là một zumpus. Mọi terpus đều là một gerpus. Tom là một storpus. Mọi zumpus đều là một jompus. Mọi sterpus đều là một timpus. Mọi storpus đều là một boompus. Tom là một boompus. Mọi timpus đều là một tumpus. Eva là boompus hay gerpus?",
        "gold_vi": "Eva là một gerpus.",
        "cot_pred_vi": "Eva là một gerpus.",
        "coconut_pred_vi": "Eva là một gerpus."
      },
      {
        "id": "test-268",
        "question": "Max is a bompus. Every wumpus is a lorpus. Every rorpus is a kerpus. Davis is a lempus. Every yimpus is a yerpus. Every gorpus is a bompus. Every shumpus is a wumpus. Every yimpus is a bompus. Davis is a zhorpus. Every shumpus is a rorpus. Rex is a rempus. Every yerpus is a bompus. Every rorpus is a wumpus. Every zhorpus is a shumpus. Every lorpus is a gwompus. Every yerpus is a gorpus. Every kerpus is a hilpus. Max is a yimpus. Rex is a wumpus. Max is a lempus. Is Davis a gwompus or bompus?",
        "gold": "Davis is a gwompus.",
        "cot_pred": "Davis is a gwompus.",
        "coconut_pred": "Davis is a gwompus.",
        "cot_raw": "Max is a bompus. Every wumpus is a lorpus. Every rorpus is a kerpus. Davis is a lempus. Every yimpus is a yerpus. Every gorpus is a bompus. Every shumpus is a wumpus. Every yimpus is a bompus. Davis is a zhorpus. Every shumpus is a rorpus. Rex is a rempus. Every yerpus is a bompus. Every rorpus is a wumpus. Every zhorpus is a shumpus. Every lorpus is a gwompus. Every yerpus is a gorpus. Every kerpus is a hilpus. Max is a yimpus. Rex is a wumpus. Max is a lempus. Is Davis a gwompus or bompus?\nDavis is a zhorpus.\nEvery zhorpus is a shumpus.\nEvery shumpus is a rorpus.\nEvery rorpus is a kerpus.\nEvery kerpus is a hilpus.\nEvery hilpus is a gwompus.\n### Davis is a gwompus.",
        "coconut_raw": "Max is a bompus. Every wumpus is a lorpus. Every rorpus is a kerpus. Davis is a lempus. Every yimpus is a yerpus. Every gorpus is a bompus. Every shumpus is a wumpus. Every yimpus is a bompus. Davis is a zhorpus. Every shumpus is a rorpus. Rex is a rempus. Every yerpus is a bompus. Every rorpus is a wumpus. Every zhorpus is a shumpus. Every lorpus is a gwompus. Every yerpus is a gorpus. Every kerpus is a hilpus. Max is a yimpus. Rex is a wumpus. Max is a lempus. Is Davis a gwompus or bompus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Davis is a gwompus.",
        "cot_correct": true,
        "coconut_correct": true,
        "cot_gen_tokens": 78,
        "coconut_latent_steps": 6,
        "question_vi": "Max là một bompus. Mọi wumpus đều là một lorpus. Mọi rorpus đều là một kerpus. Davis là một lempus. Mọi yimpus đều là một yerpus. Mọi gorpus đều là một bompus. Mọi shumpus đều là một wumpus. Mọi yimpus đều là một bompus. Davis là một zhorpus. Mọi shumpus đều là một rorpus. Rex là một rempus. Mọi yerpus đều là một bompus. Mọi rorpus đều là một wumpus. Mọi zhorpus đều là một shumpus. Mọi lorpus đều là một gwompus. Mọi yerpus đều là một gorpus. Mọi kerpus đều là một hilpus. Max là một yimpus. Rex là một wumpus. Max là một lempus. Davis là gwompus hay bompus?",
        "gold_vi": "Davis là một gwompus.",
        "cot_pred_vi": "Davis là một gwompus.",
        "coconut_pred_vi": "Davis là một gwompus."
      },
      {
        "id": "test-219",
        "question": "Stella is a lorpus. Every worpus is a fompus. Sally is a sterpus. Every worpus is a numpus. Every jompus is a bompus. Every yumpus is a gerpus. Max is a yumpus. Every fompus is a numpus. Eva is a yimpus. Max is a grimpus. Every fompus is a vumpus. Every fompus is a jompus. Every fompus is a bompus. Every numpus is a rompus. Every yumpus is a wumpus. Every jompus is a felpus. Every wumpus is a hilpus. Every lorpus is a numpus. Every fompus is a lorpus. Stella is a fompus. Stella is a worpus. Every yumpus is a grimpus. Is Max a hilpus or rompus?",
        "gold": "Max is a hilpus.",
        "cot_pred": "Max is a hilpus.",
        "coconut_pred": "Max is a hilpus.",
        "cot_raw": "Stella is a lorpus. Every worpus is a fompus. Sally is a sterpus. Every worpus is a numpus. Every jompus is a bompus. Every yumpus is a gerpus. Max is a yumpus. Every fompus is a numpus. Eva is a yimpus. Max is a grimpus. Every fompus is a vumpus. Every fompus is a jompus. Every fompus is a bompus. Every numpus is a rompus. Every yumpus is a wumpus. Every jompus is a felpus. Every wumpus is a hilpus. Every lorpus is a numpus. Every fompus is a lorpus. Stella is a fompus. Stella is a worpus. Every yumpus is a grimpus. Is Max a hilpus or rompus?\nMax is a yumpus.\nEvery yumpus is a wumpus.\nEvery wumpus is a hilpus.\n### Max is a hilpus.",
        "coconut_raw": "Stella is a lorpus. Every worpus is a fompus. Sally is a sterpus. Every worpus is a numpus. Every jompus is a bompus. Every yumpus is a gerpus. Max is a yumpus. Every fompus is a numpus. Eva is a yimpus. Max is a grimpus. Every fompus is a vumpus. Every fompus is a jompus. Every fompus is a bompus. Every numpus is a rompus. Every yumpus is a wumpus. Every jompus is a felpus. Every wumpus is a hilpus. Every lorpus is a numpus. Every fompus is a lorpus. Stella is a fompus. Stella is a worpus. Every yumpus is a grimpus. Is Max a hilpus or rompus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Max is a hilpus.",
        "cot_correct": true,
        "coconut_correct": true,
        "cot_gen_tokens": 41,
        "coconut_latent_steps": 6,
        "question_vi": "Stella là một lorpus. Mọi worpus đều là một fompus. Sally là một sterpus. Mọi worpus đều là một numpus. Mọi jompus đều là một bompus. Mọi yumpus đều là một gerpus. Max là một yumpus. Mọi fompus đều là một numpus. Eva là một yimpus. Max là một grimpus. Mọi fompus đều là một vumpus. Mọi fompus đều là một jompus. Mọi fompus đều là một bompus. Mọi numpus đều là một rompus. Mọi yumpus đều là một wumpus. Mọi jompus đều là một felpus. Mọi wumpus đều là một hilpus. Mọi lorpus đều là một numpus. Mọi fompus đều là một lorpus. Stella là một fompus. Stella là một worpus. Mọi yumpus đều là một grimpus. Max là hilpus hay rompus?",
        "gold_vi": "Max là một hilpus.",
        "cot_pred_vi": "Max là một hilpus.",
        "coconut_pred_vi": "Max là một hilpus."
      },
      {
        "id": "test-475",
        "question": "Every lempus is a lorpus. Every lempus is a chorpus. Every grimpus is a chorpus. Fae is a yerpus. Every numpus is a vumpus. Fae is a zhorpus. Max is a wumpus. Every wumpus is a lempus. Max is a rompus. Every dumpus is a boompus. Every grimpus is a vumpus. Every rompus is a chorpus. Every rompus is a wumpus. Every hilpus is a sterpus. Every rompus is a lempus. Every grimpus is a dumpus. Every yerpus is a jompus. Every yerpus is a quimpus. Every lempus is a numpus. Fae is a quimpus. Every wumpus is a grimpus. Every rompus is a jompus. Every quimpus is a hilpus. Is Max a zhorpus or boompus?",
        "gold": "Max is a boompus.",
        "cot_pred": "Max is a boompus.",
        "coconut_pred": "Max is a boompus.",
        "cot_raw": "Every lempus is a lorpus. Every lempus is a chorpus. Every grimpus is a chorpus. Fae is a yerpus. Every numpus is a vumpus. Fae is a zhorpus. Max is a wumpus. Every wumpus is a lempus. Max is a rompus. Every dumpus is a boompus. Every grimpus is a vumpus. Every rompus is a chorpus. Every rompus is a wumpus. Every hilpus is a sterpus. Every rompus is a lempus. Every grimpus is a dumpus. Every yerpus is a jompus. Every yerpus is a quimpus. Every lempus is a numpus. Fae is a quimpus. Every wumpus is a grimpus. Every rompus is a jompus. Every quimpus is a hilpus. Is Max a zhorpus or boompus?\nMax is a rompus.\nEvery rompus is a wumpus.\nEvery wumpus is a lempus.\nEvery lempus is a numpus.\nEvery numpus is a vumpus.\nEvery vumpus is a wumpus.\nEvery wumpus is a grimpus.\nEvery grimpus is a dumpus.\nEvery dumpus is a boompus.\n### Max is a boompus.",
        "coconut_raw": "Every lempus is a lorpus. Every lempus is a chorpus. Every grimpus is a chorpus. Fae is a yerpus. Every numpus is a vumpus. Fae is a zhorpus. Max is a wumpus. Every wumpus is a lempus. Max is a rompus. Every dumpus is a boompus. Every grimpus is a vumpus. Every rompus is a chorpus. Every rompus is a wumpus. Every hilpus is a sterpus. Every rompus is a lempus. Every grimpus is a dumpus. Every yerpus is a jompus. Every yerpus is a quimpus. Every lempus is a numpus. Fae is a quimpus. Every wumpus is a grimpus. Every rompus is a jompus. Every quimpus is a hilpus. Is Max a zhorpus or boompus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Max is a boompus.",
        "cot_correct": true,
        "coconut_correct": true,
        "cot_gen_tokens": 103,
        "coconut_latent_steps": 6,
        "question_vi": "Mọi lempus đều là một lorpus. Mọi lempus đều là một chorpus. Mọi grimpus đều là một chorpus. Fae là một yerpus. Mọi numpus đều là một vumpus. Fae là một zhorpus. Max là một wumpus. Mọi wumpus đều là một lempus. Max là một rompus. Mọi dumpus đều là một boompus. Mọi grimpus đều là một vumpus. Mọi rompus đều là một chorpus. Mọi rompus đều là một wumpus. Mọi hilpus đều là một sterpus. Mọi rompus đều là một lempus. Mọi grimpus đều là một dumpus. Mọi yerpus đều là một jompus. Mọi yerpus đều là một quimpus. Mọi lempus đều là một numpus. Fae là một quimpus. Mọi wumpus đều là một grimpus. Mọi rompus đều là một jompus. Mọi quimpus đều là một hilpus. Max là zhorpus hay boompus?",
        "gold_vi": "Max là một boompus.",
        "cot_pred_vi": "Max là một boompus.",
        "coconut_pred_vi": "Max là một boompus."
      }
    ],
    "only_cot": [
      {
        "id": "test-303",
        "question": "Sally is a boompus. Every jompus is a storpus. Every brimpus is a timpus. Every brimpus is a vumpus. Every boompus is a grimpus. Every timpus is a numpus. Every worpus is a brimpus. Sam is a timpus. Sally is a yimpus. Every quimpus is a dumpus. Every jompus is a quimpus. Sally is a gorpus. Every grimpus is a storpus. Every worpus is a timpus. Every gorpus is a yerpus. Every yerpus is a dumpus. Sam is a worpus. Every chorpus is a vumpus. Every worpus is a chorpus. Every jompus is a tumpus. Every brimpus is a chorpus. Every yimpus is a terpus. Sally is a jompus. Is Sally a dumpus or numpus?",
        "gold": "Sally is a dumpus.",
        "cot_pred": "Sally is a dumpus.",
        "coconut_pred": "Sally is a numpus.",
        "cot_raw": "Sally is a boompus. Every jompus is a storpus. Every brimpus is a timpus. Every brimpus is a vumpus. Every boompus is a grimpus. Every timpus is a numpus. Every worpus is a brimpus. Sam is a timpus. Sally is a yimpus. Every quimpus is a dumpus. Every jompus is a quimpus. Sally is a gorpus. Every grimpus is a storpus. Every worpus is a timpus. Every gorpus is a yerpus. Every yerpus is a dumpus. Sam is a worpus. Every chorpus is a vumpus. Every worpus is a chorpus. Every jompus is a tumpus. Every brimpus is a chorpus. Every yimpus is a terpus. Sally is a jompus. Is Sally a dumpus or numpus?\nSally is a yimpus.\nEvery yimpus is a terpus.\nEvery terpus is a worpus.\nEvery worpus is a brimpus.\nEvery brimpus is a dumpus.\n### Sally is a dumpus.",
        "coconut_raw": "Sally is a boompus. Every jompus is a storpus. Every brimpus is a timpus. Every brimpus is a vumpus. Every boompus is a grimpus. Every timpus is a numpus. Every worpus is a brimpus. Sam is a timpus. Sally is a yimpus. Every quimpus is a dumpus. Every jompus is a quimpus. Sally is a gorpus. Every grimpus is a storpus. Every worpus is a timpus. Every gorpus is a yerpus. Every yerpus is a dumpus. Sam is a worpus. Every chorpus is a vumpus. Every worpus is a chorpus. Every jompus is a tumpus. Every brimpus is a chorpus. Every yimpus is a terpus. Sally is a jompus. Is Sally a dumpus or numpus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Sally is a numpus.",
        "cot_correct": true,
        "coconut_correct": false,
        "cot_gen_tokens": 60,
        "coconut_latent_steps": 6,
        "question_vi": "Sally là một boompus. Mọi jompus đều là một storpus. Mọi brimpus đều là một timpus. Mọi brimpus đều là một vumpus. Mọi boompus đều là một grimpus. Mọi timpus đều là một numpus. Mọi worpus đều là một brimpus. Sam là một timpus. Sally là một yimpus. Mọi quimpus đều là một dumpus. Mọi jompus đều là một quimpus. Sally là một gorpus. Mọi grimpus đều là một storpus. Mọi worpus đều là một timpus. Mọi gorpus đều là một yerpus. Mọi yerpus đều là một dumpus. Sam là một worpus. Mọi chorpus đều là một vumpus. Mọi worpus đều là một chorpus. Mọi jompus đều là một tumpus. Mọi brimpus đều là một chorpus. Mọi yimpus đều là một terpus. Sally là một jompus. Sally là dumpus hay numpus?",
        "gold_vi": "Sally là một dumpus.",
        "cot_pred_vi": "Sally là một dumpus.",
        "coconut_pred_vi": "Sally là một numpus."
      },
      {
        "id": "test-185",
        "question": "Every scrompus is a impus. Every vumpus is a scrompus. Fae is a yerpus. Every worpus is a kerpus. Wren is a vumpus. Fae is a chorpus. Every scrompus is a terpus. Every scrompus is a yumpus. Every worpus is a jelpus. Every yerpus is a sterpus. Wren is a zumpus. Every hilpus is a sterpus. Every yimpus is a worpus. Every worpus is a yumpus. Every hilpus is a numpus. Every yimpus is a vumpus. Fae is a hilpus. Every rempus is a vumpus. Every terpus is a impus. Every yerpus is a chorpus. Every chorpus is a hilpus. Wren is a rempus. Every yimpus is a rempus. Wren is a yimpus. Every yimpus is a boompus. Is Wren a numpus or impus?",
        "gold": "Wren is a impus.",
        "cot_pred": "Wren is a impus.",
        "coconut_pred": "Wren is a numpus.",
        "cot_raw": "Every scrompus is a impus. Every vumpus is a scrompus. Fae is a yerpus. Every worpus is a kerpus. Wren is a vumpus. Fae is a chorpus. Every scrompus is a terpus. Every scrompus is a yumpus. Every worpus is a jelpus. Every yerpus is a sterpus. Wren is a zumpus. Every hilpus is a sterpus. Every yimpus is a worpus. Every worpus is a yumpus. Every hilpus is a numpus. Every yimpus is a vumpus. Fae is a hilpus. Every rempus is a vumpus. Every terpus is a impus. Every yerpus is a chorpus. Every chorpus is a hilpus. Wren is a rempus. Every yimpus is a rempus. Wren is a yimpus. Every yimpus is a boompus. Is Wren a numpus or impus?\nWren is a yimpus.\nEvery yimpus is a worpus.\nEvery worpus is a yimpus.\nEvery yimpus is a impus.\n### Wren is a impus.",
        "coconut_raw": "Every scrompus is a impus. Every vumpus is a scrompus. Fae is a yerpus. Every worpus is a kerpus. Wren is a vumpus. Fae is a chorpus. Every scrompus is a terpus. Every scrompus is a yumpus. Every worpus is a jelpus. Every yerpus is a sterpus. Wren is a zumpus. Every hilpus is a sterpus. Every yimpus is a worpus. Every worpus is a yumpus. Every hilpus is a numpus. Every yimpus is a vumpus. Fae is a hilpus. Every rempus is a vumpus. Every terpus is a impus. Every yerpus is a chorpus. Every chorpus is a hilpus. Wren is a rempus. Every yimpus is a rempus. Wren is a yimpus. Every yimpus is a boompus. Is Wren a numpus or impus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Wren is a numpus.",
        "cot_correct": true,
        "coconut_correct": false,
        "cot_gen_tokens": 50,
        "coconut_latent_steps": 6,
        "question_vi": "Mọi scrompus đều là một impus. Mọi vumpus đều là một scrompus. Fae là một yerpus. Mọi worpus đều là một kerpus. Wren là một vumpus. Fae là một chorpus. Mọi scrompus đều là một terpus. Mọi scrompus đều là một yumpus. Mọi worpus đều là một jelpus. Mọi yerpus đều là một sterpus. Wren là một zumpus. Mọi hilpus đều là một sterpus. Mọi yimpus đều là một worpus. Mọi worpus đều là một yumpus. Mọi hilpus đều là một numpus. Mọi yimpus đều là một vumpus. Fae là một hilpus. Mọi rempus đều là một vumpus. Mọi terpus đều là một impus. Mọi yerpus đều là một chorpus. Mọi chorpus đều là một hilpus. Wren là một rempus. Mọi yimpus đều là một rempus. Wren là một yimpus. Mọi yimpus đều là một boompus. Wren là numpus hay impus?",
        "gold_vi": "Wren là một impus.",
        "cot_pred_vi": "Wren là một impus.",
        "coconut_pred_vi": "Wren là một numpus."
      },
      {
        "id": "test-151",
        "question": "Every yumpus is a lorpus. Every lorpus is a felpus. Every gorpus is a lempus. Every vumpus is a sterpus. Every wumpus is a storpus. Every sterpus is a lempus. Every vumpus is a timpus. Fae is a rompus. Rex is a vumpus. Rex is a scrompus. Polly is a worpus. Every timpus is a lempus. Every scrompus is a lempus. Every hilpus is a storpus. Every timpus is a sterpus. Every vumpus is a lempus. Every scrompus is a timpus. Every timpus is a worpus. Every wumpus is a kerpus. Polly is a wumpus. Every timpus is a impus. Every vumpus is a scrompus. Every timpus is a gorpus. Every gorpus is a yumpus. Polly is a hilpus. Is Rex a felpus or storpus?",
        "gold": "Rex is a felpus.",
        "cot_pred": "Rex is a felpus.",
        "coconut_pred": "Rex is a storpus.",
        "cot_raw": "Every yumpus is a lorpus. Every lorpus is a felpus. Every gorpus is a lempus. Every vumpus is a sterpus. Every wumpus is a storpus. Every sterpus is a lempus. Every vumpus is a timpus. Fae is a rompus. Rex is a vumpus. Rex is a scrompus. Polly is a worpus. Every timpus is a lempus. Every scrompus is a lempus. Every hilpus is a storpus. Every timpus is a sterpus. Every vumpus is a lempus. Every scrompus is a timpus. Every timpus is a worpus. Every wumpus is a kerpus. Polly is a wumpus. Every timpus is a impus. Every vumpus is a scrompus. Every timpus is a gorpus. Every gorpus is a yumpus. Polly is a hilpus. Is Rex a felpus or storpus?\nRex is a vumpus.\nEvery vumpus is a timpus.\nEvery timpus is a felpus.\n### Rex is a felpus.",
        "coconut_raw": "Every yumpus is a lorpus. Every lorpus is a felpus. Every gorpus is a lempus. Every vumpus is a sterpus. Every wumpus is a storpus. Every sterpus is a lempus. Every vumpus is a timpus. Fae is a rompus. Rex is a vumpus. Rex is a scrompus. Polly is a worpus. Every timpus is a lempus. Every scrompus is a lempus. Every hilpus is a storpus. Every timpus is a sterpus. Every vumpus is a lempus. Every scrompus is a timpus. Every timpus is a worpus. Every wumpus is a kerpus. Polly is a wumpus. Every timpus is a impus. Every vumpus is a scrompus. Every timpus is a gorpus. Every gorpus is a yumpus. Polly is a hilpus. Is Rex a felpus or storpus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Rex is a storpus.",
        "cot_correct": true,
        "coconut_correct": false,
        "cot_gen_tokens": 39,
        "coconut_latent_steps": 6,
        "question_vi": "Mọi yumpus đều là một lorpus. Mọi lorpus đều là một felpus. Mọi gorpus đều là một lempus. Mọi vumpus đều là một sterpus. Mọi wumpus đều là một storpus. Mọi sterpus đều là một lempus. Mọi vumpus đều là một timpus. Fae là một rompus. Rex là một vumpus. Rex là một scrompus. Polly là một worpus. Mọi timpus đều là một lempus. Mọi scrompus đều là một lempus. Mọi hilpus đều là một storpus. Mọi timpus đều là một sterpus. Mọi vumpus đều là một lempus. Mọi scrompus đều là một timpus. Mọi timpus đều là một worpus. Mọi wumpus đều là một kerpus. Polly là một wumpus. Mọi timpus đều là một impus. Mọi vumpus đều là một scrompus. Mọi timpus đều là một gorpus. Mọi gorpus đều là một yumpus. Polly là một hilpus. Rex là felpus hay storpus?",
        "gold_vi": "Rex là một felpus.",
        "cot_pred_vi": "Rex là một felpus.",
        "coconut_pred_vi": "Rex là một storpus."
      },
      {
        "id": "test-58",
        "question": "Every chorpus is a rompus. Rex is a quimpus. Every lempus is a tumpus. Wren is a lempus. Every yimpus is a rempus. Wren is a yimpus. Rex is a storpus. Every zumpus is a scrompus. Every fompus is a zumpus. Every fompus is a chorpus. Every quimpus is a scrompus. Rex is a hilpus. Every yimpus is a rorpus. Every storpus is a shumpus. Wren is a jompus. Every chorpus is a felpus. Every rempus is a jompus. Every shumpus is a felpus. Every quimpus is a storpus. Every zumpus is a terpus. Every fompus is a storpus. Every quimpus is a felpus. Rex is a rompus. Rex is a fompus. Every fompus is a shumpus. Every fompus is a wumpus. Is Rex a terpus or tumpus?",
        "gold": "Rex is a terpus.",
        "cot_pred": "Rex is a terpus.",
        "coconut_pred": "Rex is a tumpus.",
        "cot_raw": "Every chorpus is a rompus. Rex is a quimpus. Every lempus is a tumpus. Wren is a lempus. Every yimpus is a rempus. Wren is a yimpus. Rex is a storpus. Every zumpus is a scrompus. Every fompus is a zumpus. Every fompus is a chorpus. Every quimpus is a scrompus. Rex is a hilpus. Every yimpus is a rorpus. Every storpus is a shumpus. Wren is a jompus. Every chorpus is a felpus. Every rempus is a jompus. Every shumpus is a felpus. Every quimpus is a storpus. Every zumpus is a terpus. Every fompus is a storpus. Every quimpus is a felpus. Rex is a rompus. Rex is a fompus. Every fompus is a shumpus. Every fompus is a wumpus. Is Rex a terpus or tumpus?\nRex is a quimpus.\nEvery quimpus is a felpus.\nEvery felpus is a quimpus.\nEvery quimpus is a terpus.\n### Rex is a terpus.",
        "coconut_raw": "Every chorpus is a rompus. Rex is a quimpus. Every lempus is a tumpus. Wren is a lempus. Every yimpus is a rempus. Wren is a yimpus. Rex is a storpus. Every zumpus is a scrompus. Every fompus is a zumpus. Every fompus is a chorpus. Every quimpus is a scrompus. Rex is a hilpus. Every yimpus is a rorpus. Every storpus is a shumpus. Wren is a jompus. Every chorpus is a felpus. Every rempus is a jompus. Every shumpus is a felpus. Every quimpus is a storpus. Every zumpus is a terpus. Every fompus is a storpus. Every quimpus is a felpus. Rex is a rompus. Rex is a fompus. Every fompus is a shumpus. Every fompus is a wumpus. Is Rex a terpus or tumpus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Rex is a tumpus.",
        "cot_correct": true,
        "coconut_correct": false,
        "cot_gen_tokens": 50,
        "coconut_latent_steps": 6,
        "question_vi": "Mọi chorpus đều là một rompus. Rex là một quimpus. Mọi lempus đều là một tumpus. Wren là một lempus. Mọi yimpus đều là một rempus. Wren là một yimpus. Rex là một storpus. Mọi zumpus đều là một scrompus. Mọi fompus đều là một zumpus. Mọi fompus đều là một chorpus. Mọi quimpus đều là một scrompus. Rex là một hilpus. Mọi yimpus đều là một rorpus. Mọi storpus đều là một shumpus. Wren là một jompus. Mọi chorpus đều là một felpus. Mọi rempus đều là một jompus. Mọi shumpus đều là một felpus. Mọi quimpus đều là một storpus. Mọi zumpus đều là một terpus. Mọi fompus đều là một storpus. Mọi quimpus đều là một felpus. Rex là một rompus. Rex là một fompus. Mọi fompus đều là một shumpus. Mọi fompus đều là một wumpus. Rex là terpus hay tumpus?",
        "gold_vi": "Rex là một terpus.",
        "cot_pred_vi": "Rex là một terpus.",
        "coconut_pred_vi": "Rex là một tumpus."
      }
    ],
    "both_wrong": [
      {
        "id": "test-229",
        "question": "Wren is a bompus. Every rorpus is a lempus. Every jompus is a zumpus. Every kerpus is a zhorpus. Every zumpus is a felpus. Oliver is a terpus. Every rorpus is a kerpus. Every jompus is a terpus. Every jompus is a boompus. Every chorpus is a timpus. Every jompus is a bompus. Wren is a chorpus. Davis is a lempus. Every timpus is a gerpus. Wren is a rompus. Every zumpus is a boompus. Every rompus is a chorpus. Every lempus is a kerpus. Every rompus is a jompus. Every boompus is a timpus. Davis is a lorpus. Davis is a rorpus. Every chorpus is a bompus. Every rompus is a bompus. Every boompus is a felpus. Every boompus is a tumpus. Every zumpus is a vumpus. Davis is a kerpus. Is Wren a zhorpus or felpus?",
        "gold": "Wren is a felpus.",
        "cot_pred": "Wren is a gerpus.",
        "coconut_pred": "Wren is a zhorpus.",
        "cot_raw": "Wren is a bompus. Every rorpus is a lempus. Every jompus is a zumpus. Every kerpus is a zhorpus. Every zumpus is a felpus. Oliver is a terpus. Every rorpus is a kerpus. Every jompus is a terpus. Every jompus is a boompus. Every chorpus is a timpus. Every jompus is a bompus. Wren is a chorpus. Davis is a lempus. Every timpus is a gerpus. Wren is a rompus. Every zumpus is a boompus. Every rompus is a chorpus. Every lempus is a kerpus. Every rompus is a jompus. Every boompus is a timpus. Davis is a lorpus. Davis is a rorpus. Every chorpus is a bompus. Every rompus is a bompus. Every boompus is a felpus. Every boompus is a tumpus. Every zumpus is a vumpus. Davis is a kerpus. Is Wren a zhorpus or felpus?\nWren is a chorpus.\nEvery chorpus is a timpus.\nEvery timpus is a gerpus.\n### Wren is a gerpus.",
        "coconut_raw": "Wren is a bompus. Every rorpus is a lempus. Every jompus is a zumpus. Every kerpus is a zhorpus. Every zumpus is a felpus. Oliver is a terpus. Every rorpus is a kerpus. Every jompus is a terpus. Every jompus is a boompus. Every chorpus is a timpus. Every jompus is a bompus. Wren is a chorpus. Davis is a lempus. Every timpus is a gerpus. Wren is a rompus. Every zumpus is a boompus. Every rompus is a chorpus. Every lempus is a kerpus. Every rompus is a jompus. Every boompus is a timpus. Davis is a lorpus. Davis is a rorpus. Every chorpus is a bompus. Every rompus is a bompus. Every boompus is a felpus. Every boompus is a tumpus. Every zumpus is a vumpus. Davis is a kerpus. Is Wren a zhorpus or felpus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Wren is a zhorpus.",
        "cot_correct": false,
        "coconut_correct": false,
        "cot_gen_tokens": 41,
        "coconut_latent_steps": 6,
        "question_vi": "Wren là một bompus. Mọi rorpus đều là một lempus. Mọi jompus đều là một zumpus. Mọi kerpus đều là một zhorpus. Mọi zumpus đều là một felpus. Oliver là một terpus. Mọi rorpus đều là một kerpus. Mọi jompus đều là một terpus. Mọi jompus đều là một boompus. Mọi chorpus đều là một timpus. Mọi jompus đều là một bompus. Wren là một chorpus. Davis là một lempus. Mọi timpus đều là một gerpus. Wren là một rompus. Mọi zumpus đều là một boompus. Mọi rompus đều là một chorpus. Mọi lempus đều là một kerpus. Mọi rompus đều là một jompus. Mọi boompus đều là một timpus. Davis là một lorpus. Davis là một rorpus. Mọi chorpus đều là một bompus. Mọi rompus đều là một bompus. Mọi boompus đều là một felpus. Mọi boompus đều là một tumpus. Mọi zumpus đều là một vumpus. Davis là một kerpus. Wren là zhorpus hay felpus?",
        "gold_vi": "Wren là một felpus.",
        "cot_pred_vi": "Wren là một gerpus.",
        "coconut_pred_vi": "Wren là một zhorpus."
      },
      {
        "id": "test-49",
        "question": "Rex is a hilpus. Every jelpus is a storpus. Every scrompus is a yumpus. Every hilpus is a kerpus. Every hilpus is a tumpus. Every scrompus is a kerpus. Every dumpus is a scrompus. Rex is a scrompus. Polly is a gorpus. Rex is a wumpus. Every wumpus is a yumpus. Polly is a chorpus. Every sterpus is a gwompus. Every dumpus is a yumpus. Every gwompus is a jompus. Polly is a jelpus. Sam is a zhorpus. Every lempus is a yumpus. Every dumpus is a wumpus. Every jelpus is a chorpus. Every rempus is a bompus. Every dumpus is a sterpus. Every storpus is a rempus. Rex is a lempus. Rex is a dumpus. Every gorpus is a jelpus. Polly is a rempus. Every jelpus is a rempus. Every yumpus is a felpus. Polly is a rorpus. Every tumpus is a lempus. Is Rex a jompus or rorpus?",
        "gold": "Rex is a jompus.",
        "cot_pred": "Rex is a felpus.",
        "coconut_pred": "Rex is a rorpus.",
        "cot_raw": "Rex is a hilpus. Every jelpus is a storpus. Every scrompus is a yumpus. Every hilpus is a kerpus. Every hilpus is a tumpus. Every scrompus is a kerpus. Every dumpus is a scrompus. Rex is a scrompus. Polly is a gorpus. Rex is a wumpus. Every wumpus is a yumpus. Polly is a chorpus. Every sterpus is a gwompus. Every dumpus is a yumpus. Every gwompus is a jompus. Polly is a jelpus. Sam is a zhorpus. Every lempus is a yumpus. Every dumpus is a wumpus. Every jelpus is a chorpus. Every rempus is a bompus. Every dumpus is a sterpus. Every storpus is a rempus. Rex is a lempus. Rex is a dumpus. Every gorpus is a jelpus. Polly is a rempus. Every jelpus is a rempus. Every yumpus is a felpus. Polly is a rorpus. Every tumpus is a lempus. Is Rex a jompus or rorpus?\nRex is a scrompus.\nEvery scrompus is a yumpus.\nEvery yumpus is a felpus.\n### Rex is a felpus.",
        "coconut_raw": "Rex is a hilpus. Every jelpus is a storpus. Every scrompus is a yumpus. Every hilpus is a kerpus. Every hilpus is a tumpus. Every scrompus is a kerpus. Every dumpus is a scrompus. Rex is a scrompus. Polly is a gorpus. Rex is a wumpus. Every wumpus is a yumpus. Polly is a chorpus. Every sterpus is a gwompus. Every dumpus is a yumpus. Every gwompus is a jompus. Polly is a jelpus. Sam is a zhorpus. Every lempus is a yumpus. Every dumpus is a wumpus. Every jelpus is a chorpus. Every rempus is a bompus. Every dumpus is a sterpus. Every storpus is a rempus. Rex is a lempus. Rex is a dumpus. Every gorpus is a jelpus. Polly is a rempus. Every jelpus is a rempus. Every yumpus is a felpus. Polly is a rorpus. Every tumpus is a lempus. Is Rex a jompus or rorpus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Rex is a rorpus.",
        "cot_correct": false,
        "coconut_correct": false,
        "cot_gen_tokens": 41,
        "coconut_latent_steps": 6,
        "question_vi": "Rex là một hilpus. Mọi jelpus đều là một storpus. Mọi scrompus đều là một yumpus. Mọi hilpus đều là một kerpus. Mọi hilpus đều là một tumpus. Mọi scrompus đều là một kerpus. Mọi dumpus đều là một scrompus. Rex là một scrompus. Polly là một gorpus. Rex là một wumpus. Mọi wumpus đều là một yumpus. Polly là một chorpus. Mọi sterpus đều là một gwompus. Mọi dumpus đều là một yumpus. Mọi gwompus đều là một jompus. Polly là một jelpus. Sam là một zhorpus. Mọi lempus đều là một yumpus. Mọi dumpus đều là một wumpus. Mọi jelpus đều là một chorpus. Mọi rempus đều là một bompus. Mọi dumpus đều là một sterpus. Mọi storpus đều là một rempus. Rex là một lempus. Rex là một dumpus. Mọi gorpus đều là một jelpus. Polly là một rempus. Mọi jelpus đều là một rempus. Mọi yumpus đều là một felpus. Polly là một rorpus. Mọi tumpus đều là một lempus. Rex là jompus hay rorpus?",
        "gold_vi": "Rex là một jompus.",
        "cot_pred_vi": "Rex là một felpus.",
        "coconut_pred_vi": "Rex là một rorpus."
      },
      {
        "id": "test-144",
        "question": "Every dumpus is a kerpus. Every dumpus is a wumpus. Every yerpus is a zumpus. Every hilpus is a dumpus. Every lempus is a worpus. Every rorpus is a jompus. Every grimpus is a lorpus. Every wumpus is a rorpus. Every gwompus is a lempus. Every kerpus is a yumpus. Fae is a numpus. Bob is a numpus. Every dumpus is a brimpus. Gabriel is a dumpus. Every dumpus is a grimpus. Gabriel is a sterpus. Every hilpus is a yumpus. Gabriel is a hilpus. Every rorpus is a gwompus. Every yumpus is a sterpus. Every worpus is a lorpus. Every wumpus is a gwompus. Every kerpus is a lempus. Every wumpus is a kerpus. Every wumpus is a jompus. Every yumpus is a grimpus. Stella is a yerpus. Stella is a scrompus. Every gwompus is a worpus. Every scrompus is a yerpus. Is Gabriel a jompus or zumpus?",
        "gold": "Gabriel is a jompus.",
        "cot_pred": "Gabriel is a lorpus.",
        "coconut_pred": "Gabriel is a zumpus.",
        "cot_raw": "Every dumpus is a kerpus. Every dumpus is a wumpus. Every yerpus is a zumpus. Every hilpus is a dumpus. Every lempus is a worpus. Every rorpus is a jompus. Every grimpus is a lorpus. Every wumpus is a rorpus. Every gwompus is a lempus. Every kerpus is a yumpus. Fae is a numpus. Bob is a numpus. Every dumpus is a brimpus. Gabriel is a dumpus. Every dumpus is a grimpus. Gabriel is a sterpus. Every hilpus is a yumpus. Gabriel is a hilpus. Every rorpus is a gwompus. Every yumpus is a sterpus. Every worpus is a lorpus. Every wumpus is a gwompus. Every kerpus is a lempus. Every wumpus is a kerpus. Every wumpus is a jompus. Every yumpus is a grimpus. Stella is a yerpus. Stella is a scrompus. Every gwompus is a worpus. Every scrompus is a yerpus. Is Gabriel a jompus or zumpus?\nGabriel is a hilpus.\nEvery hilpus is a yumpus.\nEvery yumpus is a grimpus.\nEvery grimpus is a lorpus.\nEvery lorpus is a worpus.\nEvery worpus is a lorpus.\n### Gabriel is a lorpus.",
        "coconut_raw": "Every dumpus is a kerpus. Every dumpus is a wumpus. Every yerpus is a zumpus. Every hilpus is a dumpus. Every lempus is a worpus. Every rorpus is a jompus. Every grimpus is a lorpus. Every wumpus is a rorpus. Every gwompus is a lempus. Every kerpus is a yumpus. Fae is a numpus. Bob is a numpus. Every dumpus is a brimpus. Gabriel is a dumpus. Every dumpus is a grimpus. Gabriel is a sterpus. Every hilpus is a yumpus. Gabriel is a hilpus. Every rorpus is a gwompus. Every yumpus is a sterpus. Every worpus is a lorpus. Every wumpus is a gwompus. Every kerpus is a lempus. Every wumpus is a kerpus. Every wumpus is a jompus. Every yumpus is a grimpus. Stella is a yerpus. Stella is a scrompus. Every gwompus is a worpus. Every scrompus is a yerpus. Is Gabriel a jompus or zumpus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Gabriel is a zumpus.",
        "cot_correct": false,
        "coconut_correct": false,
        "cot_gen_tokens": 75,
        "coconut_latent_steps": 6,
        "question_vi": "Mọi dumpus đều là một kerpus. Mọi dumpus đều là một wumpus. Mọi yerpus đều là một zumpus. Mọi hilpus đều là một dumpus. Mọi lempus đều là một worpus. Mọi rorpus đều là một jompus. Mọi grimpus đều là một lorpus. Mọi wumpus đều là một rorpus. Mọi gwompus đều là một lempus. Mọi kerpus đều là một yumpus. Fae là một numpus. Bob là một numpus. Mọi dumpus đều là một brimpus. Gabriel là một dumpus. Mọi dumpus đều là một grimpus. Gabriel là một sterpus. Mọi hilpus đều là một yumpus. Gabriel là một hilpus. Mọi rorpus đều là một gwompus. Mọi yumpus đều là một sterpus. Mọi worpus đều là một lorpus. Mọi wumpus đều là một gwompus. Mọi kerpus đều là một lempus. Mọi wumpus đều là một kerpus. Mọi wumpus đều là một jompus. Mọi yumpus đều là một grimpus. Stella là một yerpus. Stella là một scrompus. Mọi gwompus đều là một worpus. Mọi scrompus đều là một yerpus. Gabriel là jompus hay zumpus?",
        "gold_vi": "Gabriel là một jompus.",
        "cot_pred_vi": "Gabriel là một lorpus.",
        "coconut_pred_vi": "Gabriel là một zumpus."
      },
      {
        "id": "test-246",
        "question": "Every felpus is a zumpus. Every felpus is a yumpus. Every numpus is a boompus. Every tumpus is a fompus. Polly is a quimpus. Every fompus is a dumpus. Every terpus is a zhorpus. Polly is a terpus. Every terpus is a quimpus. Every zhorpus is a jelpus. Every boompus is a yumpus. Every zhorpus is a rempus. Every zumpus is a dumpus. Every quimpus is a zhorpus. Sam is a rompus. Every numpus is a yumpus. Every rempus is a wumpus. Every impus is a vumpus. Rex is a vumpus. Rex is a numpus. Every quimpus is a rempus. Every rompus is a yumpus. Every numpus is a tumpus. Every tumpus is a gerpus. Every numpus is a rompus. Every felpus is a wumpus. Every felpus is a gerpus. Rex is a impus. Every rompus is a wumpus. Polly is a impus. Every boompus is a felpus. Is Rex a dumpus or jelpus?",
        "gold": "Rex is a dumpus.",
        "cot_pred": "Rex is a gerpus.",
        "coconut_pred": "Rex is a jelpus.",
        "cot_raw": "Every felpus is a zumpus. Every felpus is a yumpus. Every numpus is a boompus. Every tumpus is a fompus. Polly is a quimpus. Every fompus is a dumpus. Every terpus is a zhorpus. Polly is a terpus. Every terpus is a quimpus. Every zhorpus is a jelpus. Every boompus is a yumpus. Every zhorpus is a rempus. Every zumpus is a dumpus. Every quimpus is a zhorpus. Sam is a rompus. Every numpus is a yumpus. Every rempus is a wumpus. Every impus is a vumpus. Rex is a vumpus. Rex is a numpus. Every quimpus is a rempus. Every rompus is a yumpus. Every numpus is a tumpus. Every tumpus is a gerpus. Every numpus is a rompus. Every felpus is a wumpus. Every felpus is a gerpus. Rex is a impus. Every rompus is a wumpus. Polly is a impus. Every boompus is a felpus. Is Rex a dumpus or jelpus?\nRex is a numpus.\nEvery numpus is a tumpus.\nEvery tumpus is a gerpus.\n### Rex is a gerpus.",
        "coconut_raw": "Every felpus is a zumpus. Every felpus is a yumpus. Every numpus is a boompus. Every tumpus is a fompus. Polly is a quimpus. Every fompus is a dumpus. Every terpus is a zhorpus. Polly is a terpus. Every terpus is a quimpus. Every zhorpus is a jelpus. Every boompus is a yumpus. Every zhorpus is a rempus. Every zumpus is a dumpus. Every quimpus is a zhorpus. Sam is a rompus. Every numpus is a yumpus. Every rempus is a wumpus. Every impus is a vumpus. Rex is a vumpus. Rex is a numpus. Every quimpus is a rempus. Every rompus is a yumpus. Every numpus is a tumpus. Every tumpus is a gerpus. Every numpus is a rompus. Every felpus is a wumpus. Every felpus is a gerpus. Rex is a impus. Every rompus is a wumpus. Polly is a impus. Every boompus is a felpus. Is Rex a dumpus or jelpus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Rex is a jelpus.",
        "cot_correct": false,
        "coconut_correct": false,
        "cot_gen_tokens": 39,
        "coconut_latent_steps": 6,
        "question_vi": "Mọi felpus đều là một zumpus. Mọi felpus đều là một yumpus. Mọi numpus đều là một boompus. Mọi tumpus đều là một fompus. Polly là một quimpus. Mọi fompus đều là một dumpus. Mọi terpus đều là một zhorpus. Polly là một terpus. Mọi terpus đều là một quimpus. Mọi zhorpus đều là một jelpus. Mọi boompus đều là một yumpus. Mọi zhorpus đều là một rempus. Mọi zumpus đều là một dumpus. Mọi quimpus đều là một zhorpus. Sam là một rompus. Mọi numpus đều là một yumpus. Mọi rempus đều là một wumpus. Mọi impus đều là một vumpus. Rex là một vumpus. Rex là một numpus. Mọi quimpus đều là một rempus. Mọi rompus đều là một yumpus. Mọi numpus đều là một tumpus. Mọi tumpus đều là một gerpus. Mọi numpus đều là một rompus. Mọi felpus đều là một wumpus. Mọi felpus đều là một gerpus. Rex là một impus. Mọi rompus đều là một wumpus. Polly là một impus. Mọi boompus đều là một felpus. Rex là dumpus hay jelpus?",
        "gold_vi": "Rex là một dumpus.",
        "cot_pred_vi": "Rex là một gerpus.",
        "coconut_pred_vi": "Rex là một jelpus."
      }
    ]
  },
  "examples": {
    "train": [
      {
        "id": "train-7246",
        "question": "Every rompus is a felpus. Every gwompus is a zhorpus. Every zumpus is a impus. Every zhorpus is a wumpus. Wren is a impus. Bob is a hilpus. Every grimpus is a yimpus. Sam is a gwompus. Wren is a dumpus. Davis is a tumpus. Every grimpus is a worpus. Every yimpus is a rompus. Max is a zhorpus. Every yerpus is a rempus. Every wumpus is a yerpus. Sam is a boompus. Every yimpus is a impus. Every dumpus is a grimpus. Every rompus is a zumpus. Every dumpus is a zumpus. Is Sam a rempus or worpus?",
        "question_vi": "Mọi rompus đều là một felpus. Mọi gwompus đều là một zhorpus. Mọi zumpus đều là một impus. Mọi zhorpus đều là một wumpus. Wren là một impus. Bob là một hilpus. Mọi grimpus đều là một yimpus. Sam là một gwompus. Wren là một dumpus. Davis là một tumpus. Mọi grimpus đều là một worpus. Mọi yimpus đều là một rompus. Max là một zhorpus. Mọi yerpus đều là một rempus. Mọi wumpus đều là một yerpus. Sam là một boompus. Mọi yimpus đều là một impus. Mọi dumpus đều là một grimpus. Mọi rompus đều là một zumpus. Mọi dumpus đều là một zumpus. Sam là rempus hay worpus?",
        "answer": "Sam is a rempus.",
        "answer_vi": "Sam là một rempus.",
        "n_steps": 5,
        "steps": [
          "Sam is a gwompus.",
          "Every gwompus is a zhorpus.",
          "Every zhorpus is a wumpus.",
          "Every wumpus is a yerpus.",
          "Every yerpus is a rempus."
        ],
        "steps_vi": [
          "Sam là một gwompus.",
          "Mọi gwompus đều là một zhorpus.",
          "Mọi zhorpus đều là một wumpus.",
          "Mọi wumpus đều là một yerpus.",
          "Mọi yerpus đều là một rempus."
        ]
      },
      {
        "id": "train-8456",
        "question": "Every worpus is a rorpus. Sam is a chorpus. Sam is a zumpus. Every impus is a storpus. Every zumpus is a chorpus. Every worpus is a impus. Sam is a gorpus. Eva is a hilpus. Every zumpus is a impus. Every worpus is a jompus. Polly is a sterpus. Polly is a tumpus. Every hilpus is a rempus. Every hilpus is a tumpus. Every brimpus is a gwompus. Every chorpus is a worpus. Every hilpus is a wumpus. Eva is a lorpus. Every tumpus is a brimpus. Bob is a tumpus. Eva is a dumpus. Eva is a rempus. Is Eva a gorpus or gwompus?",
        "question_vi": "Mọi worpus đều là một rorpus. Sam là một chorpus. Sam là một zumpus. Mọi impus đều là một storpus. Mọi zumpus đều là một chorpus. Mọi worpus đều là một impus. Sam là một gorpus. Eva là một hilpus. Mọi zumpus đều là một impus. Mọi worpus đều là một jompus. Polly là một sterpus. Polly là một tumpus. Mọi hilpus đều là một rempus. Mọi hilpus đều là một tumpus. Mọi brimpus đều là một gwompus. Mọi chorpus đều là một worpus. Mọi hilpus đều là một wumpus. Eva là một lorpus. Mọi tumpus đều là một brimpus. Bob là một tumpus. Eva là một dumpus. Eva là một rempus. Eva là gorpus hay gwompus?",
        "answer": "Eva is a gwompus.",
        "answer_vi": "Eva là một gwompus.",
        "n_steps": 4,
        "steps": [
          "Eva is a hilpus.",
          "Every hilpus is a tumpus.",
          "Every tumpus is a brimpus.",
          "Every brimpus is a gwompus."
        ],
        "steps_vi": [
          "Eva là một hilpus.",
          "Mọi hilpus đều là một tumpus.",
          "Mọi tumpus đều là một brimpus.",
          "Mọi brimpus đều là một gwompus."
        ]
      },
      {
        "id": "train-13003",
        "question": "Every numpus is a yumpus. Every scrompus is a jompus. Every brimpus is a kerpus. Every storpus is a worpus. Davis is a yumpus. Sally is a scrompus. Sally is a gerpus. Every brimpus is a tumpus. Every gerpus is a scrompus. Every zhorpus is a storpus. Davis is a felpus. Davis is a zhorpus. Davis is a numpus. Every storpus is a yimpus. Every felpus is a jelpus. Every gerpus is a tumpus. Every numpus is a storpus. Every storpus is a brimpus. Every numpus is a jelpus. Every yumpus is a jelpus. Is Davis a jompus or kerpus?",
        "question_vi": "Mọi numpus đều là một yumpus. Mọi scrompus đều là một jompus. Mọi brimpus đều là một kerpus. Mọi storpus đều là một worpus. Davis là một yumpus. Sally là một scrompus. Sally là một gerpus. Mọi brimpus đều là một tumpus. Mọi gerpus đều là một scrompus. Mọi zhorpus đều là một storpus. Davis là một felpus. Davis là một zhorpus. Davis là một numpus. Mọi storpus đều là một yimpus. Mọi felpus đều là một jelpus. Mọi gerpus đều là một tumpus. Mọi numpus đều là một storpus. Mọi storpus đều là một brimpus. Mọi numpus đều là một jelpus. Mọi yumpus đều là một jelpus. Davis là jompus hay kerpus?",
        "answer": "Davis is a kerpus.",
        "answer_vi": "Davis là một kerpus.",
        "n_steps": 4,
        "steps": [
          "Davis is a numpus.",
          "Every numpus is a storpus.",
          "Every storpus is a brimpus.",
          "Every brimpus is a kerpus."
        ],
        "steps_vi": [
          "Davis là một numpus.",
          "Mọi numpus đều là một storpus.",
          "Mọi storpus đều là một brimpus.",
          "Mọi brimpus đều là một kerpus."
        ]
      }
    ],
    "valid": [
      {
        "id": "valid-179",
        "question": "Every lempus is a rompus. Every yerpus is a timpus. Every dumpus is a scrompus. Every lempus is a yerpus. Davis is a felpus. Polly is a lempus. Davis is a impus. Every lempus is a scrompus. Every felpus is a worpus. Every gwompus is a chorpus. Sally is a timpus. Every brimpus is a rempus. Wren is a timpus. Every yerpus is a brimpus. Davis is a jompus. Every rompus is a brimpus. Eva is a rompus. Every dumpus is a timpus. Polly is a yerpus. Bob is a storpus. Every rompus is a dumpus. Every felpus is a gwompus. Is Polly a worpus or rempus?",
        "question_vi": "Mọi lempus đều là một rompus. Mọi yerpus đều là một timpus. Mọi dumpus đều là một scrompus. Mọi lempus đều là một yerpus. Davis là một felpus. Polly là một lempus. Davis là một impus. Mọi lempus đều là một scrompus. Mọi felpus đều là một worpus. Mọi gwompus đều là một chorpus. Sally là một timpus. Mọi brimpus đều là một rempus. Wren là một timpus. Mọi yerpus đều là một brimpus. Davis là một jompus. Mọi rompus đều là một brimpus. Eva là một rompus. Mọi dumpus đều là một timpus. Polly là một yerpus. Bob là một storpus. Mọi rompus đều là một dumpus. Mọi felpus đều là một gwompus. Polly là worpus hay rempus?",
        "answer": "Polly is a rempus.",
        "answer_vi": "Polly là một rempus.",
        "n_steps": 3,
        "steps": [
          "Polly is a yerpus.",
          "Every yerpus is a brimpus.",
          "Every brimpus is a rempus."
        ],
        "steps_vi": [
          "Polly là một yerpus.",
          "Mọi yerpus đều là một brimpus.",
          "Mọi brimpus đều là một rempus."
        ]
      },
      {
        "id": "valid-263",
        "question": "Every storpus is a chorpus. Every storpus is a scrompus. Rex is a storpus. Sally is a kerpus. Every hilpus is a kerpus. Every chorpus is a gorpus. Sally is a terpus. Jack is a lempus. Every hilpus is a rompus. Every timpus is a vumpus. Rex is a gorpus. Every vumpus is a bompus. Every terpus is a hilpus. Rex is a wumpus. Every terpus is a impus. Every scrompus is a worpus. Every timpus is a rompus. Every storpus is a wumpus. Every worpus is a rorpus. Every chorpus is a scrompus. Every hilpus is a timpus. Every scrompus is a rorpus. Is Sally a wumpus or bompus?",
        "question_vi": "Mọi storpus đều là một chorpus. Mọi storpus đều là một scrompus. Rex là một storpus. Sally là một kerpus. Mọi hilpus đều là một kerpus. Mọi chorpus đều là một gorpus. Sally là một terpus. Jack là một lempus. Mọi hilpus đều là một rompus. Mọi timpus đều là một vumpus. Rex là một gorpus. Mọi vumpus đều là một bompus. Mọi terpus đều là một hilpus. Rex là một wumpus. Mọi terpus đều là một impus. Mọi scrompus đều là một worpus. Mọi timpus đều là một rompus. Mọi storpus đều là một wumpus. Mọi worpus đều là một rorpus. Mọi chorpus đều là một scrompus. Mọi hilpus đều là một timpus. Mọi scrompus đều là một rorpus. Sally là wumpus hay bompus?",
        "answer": "Sally is a bompus.",
        "answer_vi": "Sally là một bompus.",
        "n_steps": 5,
        "steps": [
          "Sally is a terpus.",
          "Every terpus is a hilpus.",
          "Every hilpus is a timpus.",
          "Every timpus is a vumpus.",
          "Every vumpus is a bompus."
        ],
        "steps_vi": [
          "Sally là một terpus.",
          "Mọi terpus đều là một hilpus.",
          "Mọi hilpus đều là một timpus.",
          "Mọi timpus đều là một vumpus.",
          "Mọi vumpus đều là một bompus."
        ]
      },
      {
        "id": "valid-77",
        "question": "Oliver is a storpus. Every storpus is a quimpus. Every bompus is a worpus. Every bompus is a yimpus. Davis is a rempus. Every rorpus is a vumpus. Every quimpus is a kerpus. Every bompus is a felpus. Every worpus is a yimpus. Every felpus is a yimpus. Every gorpus is a lempus. Every rorpus is a bompus. Sam is a rorpus. Oliver is a gorpus. Every gorpus is a storpus. Every lempus is a quimpus. Every bompus is a yumpus. Every worpus is a yumpus. Every lempus is a storpus. Every terpus is a rorpus. Sam is a terpus. Oliver is a lempus. Oliver is a boompus. Is Sam a kerpus or yimpus?",
        "question_vi": "Oliver là một storpus. Mọi storpus đều là một quimpus. Mọi bompus đều là một worpus. Mọi bompus đều là một yimpus. Davis là một rempus. Mọi rorpus đều là một vumpus. Mọi quimpus đều là một kerpus. Mọi bompus đều là một felpus. Mọi worpus đều là một yimpus. Mọi felpus đều là một yimpus. Mọi gorpus đều là một lempus. Mọi rorpus đều là một bompus. Sam là một rorpus. Oliver là một gorpus. Mọi gorpus đều là một storpus. Mọi lempus đều là một quimpus. Mọi bompus đều là một yumpus. Mọi worpus đều là một yumpus. Mọi lempus đều là một storpus. Mọi terpus đều là một rorpus. Sam là một terpus. Oliver là một lempus. Oliver là một boompus. Sam là kerpus hay yimpus?",
        "answer": "Sam is a yimpus.",
        "answer_vi": "Sam là một yimpus.",
        "n_steps": 3,
        "steps": [
          "Sam is a rorpus.",
          "Every rorpus is a bompus.",
          "Every bompus is a yimpus."
        ],
        "steps_vi": [
          "Sam là một rorpus.",
          "Mọi rorpus đều là một bompus.",
          "Mọi bompus đều là một yimpus."
        ]
      }
    ]
  },
  "methods": {
    "nocot": {
      "label": "Cơ bản (no-CoT)",
      "correct": 313,
      "total": 500,
      "accuracy": 0.626
    },
    "cot": {
      "label": "CoT",
      "correct": 347,
      "total": 500,
      "accuracy": 0.694
    },
    "coconut": {
      "label": "Coconut",
      "correct": 367,
      "total": 500,
      "accuracy": 0.734
    }
  },
  "prompt_example": {
    "id": "train-10356",
    "question": "Every yerpus is a quimpus. Every yerpus is a shumpus. Sally is a yerpus. Tom is a rorpus. Tom is a chorpus. Every yerpus is a tumpus. Every rorpus is a boompus. Every chorpus is a scrompus. Every zhorpus is a boompus. Every rorpus is a brimpus. Every scrompus is a zhorpus. Rex is a jompus. Every yerpus is a yumpus. Every scrompus is a brimpus. Rex is a kerpus. Every jompus is a yerpus. Every kerpus is a hilpus. Every chorpus is a rorpus. Every scrompus is a rorpus. Every chorpus is a timpus. Is Rex a shumpus or boompus?",
    "steps": [
      "Rex is a jompus.",
      "Every jompus is a yerpus.",
      "Every yerpus is a shumpus."
    ],
    "answer": "Rex is a shumpus.",
    "prompts": {
      "nocot_train": "Every yerpus is a quimpus. Every yerpus is a shumpus. Sally is a yerpus. Tom is a rorpus. Tom is a chorpus. Every yerpus is a tumpus. Every rorpus is a boompus. Every chorpus is a scrompus. Every zhorpus is a boompus. Every rorpus is a brimpus. Every scrompus is a zhorpus. Rex is a jompus. Every yerpus is a yumpus. Every scrompus is a brimpus. Rex is a kerpus. Every jompus is a yerpus. Every kerpus is a hilpus. Every chorpus is a rorpus. Every scrompus is a rorpus. Every chorpus is a timpus. Is Rex a shumpus or boompus?\n### Rex is a shumpus.",
      "cot_train": "Every yerpus is a quimpus. Every yerpus is a shumpus. Sally is a yerpus. Tom is a rorpus. Tom is a chorpus. Every yerpus is a tumpus. Every rorpus is a boompus. Every chorpus is a scrompus. Every zhorpus is a boompus. Every rorpus is a brimpus. Every scrompus is a zhorpus. Rex is a jompus. Every yerpus is a yumpus. Every scrompus is a brimpus. Rex is a kerpus. Every jompus is a yerpus. Every kerpus is a hilpus. Every chorpus is a rorpus. Every scrompus is a rorpus. Every chorpus is a timpus. Is Rex a shumpus or boompus?\nRex is a jompus.\nEvery jompus is a yerpus.\nEvery yerpus is a shumpus.\n### Rex is a shumpus.",
      "coconut_stage0_train": "Every yerpus is a quimpus. Every yerpus is a shumpus. Sally is a yerpus. Tom is a rorpus. Tom is a chorpus. Every yerpus is a tumpus. Every rorpus is a boompus. Every chorpus is a scrompus. Every zhorpus is a boompus. Every rorpus is a brimpus. Every scrompus is a zhorpus. Rex is a jompus. Every yerpus is a yumpus. Every scrompus is a brimpus. Rex is a kerpus. Every jompus is a yerpus. Every kerpus is a hilpus. Every chorpus is a rorpus. Every scrompus is a rorpus. Every chorpus is a timpus. Is Rex a shumpus or boompus?\n<|start-latent|><|end-latent|>\nRex is a jompus.\nEvery jompus is a yerpus.\nEvery yerpus is a shumpus.\n### Rex is a shumpus.",
      "coconut_stage2_train": "Every yerpus is a quimpus. Every yerpus is a shumpus. Sally is a yerpus. Tom is a rorpus. Tom is a chorpus. Every yerpus is a tumpus. Every rorpus is a boompus. Every chorpus is a scrompus. Every zhorpus is a boompus. Every rorpus is a brimpus. Every scrompus is a zhorpus. Rex is a jompus. Every yerpus is a yumpus. Every scrompus is a brimpus. Rex is a kerpus. Every jompus is a yerpus. Every kerpus is a hilpus. Every chorpus is a rorpus. Every scrompus is a rorpus. Every chorpus is a timpus. Is Rex a shumpus or boompus?\n<|start-latent|><|latent|><|latent|><|end-latent|>\nEvery yerpus is a shumpus.\n### Rex is a shumpus.",
      "coconut_test": "Every yerpus is a quimpus. Every yerpus is a shumpus. Sally is a yerpus. Tom is a rorpus. Tom is a chorpus. Every yerpus is a tumpus. Every rorpus is a boompus. Every chorpus is a scrompus. Every zhorpus is a boompus. Every rorpus is a brimpus. Every scrompus is a zhorpus. Rex is a jompus. Every yerpus is a yumpus. Every scrompus is a brimpus. Rex is a kerpus. Every jompus is a yerpus. Every kerpus is a hilpus. Every chorpus is a rorpus. Every scrompus is a rorpus. Every chorpus is a timpus. Is Rex a shumpus or boompus?\n<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>",
      "nocot_test": "Every yerpus is a quimpus. Every yerpus is a shumpus. Sally is a yerpus. Tom is a rorpus. Tom is a chorpus. Every yerpus is a tumpus. Every rorpus is a boompus. Every chorpus is a scrompus. Every zhorpus is a boompus. Every rorpus is a brimpus. Every scrompus is a zhorpus. Rex is a jompus. Every yerpus is a yumpus. Every scrompus is a brimpus. Rex is a kerpus. Every jompus is a yerpus. Every kerpus is a hilpus. Every chorpus is a rorpus. Every scrompus is a rorpus. Every chorpus is a timpus. Is Rex a shumpus or boompus?",
      "cot_test": "Every yerpus is a quimpus. Every yerpus is a shumpus. Sally is a yerpus. Tom is a rorpus. Tom is a chorpus. Every yerpus is a tumpus. Every rorpus is a boompus. Every chorpus is a scrompus. Every zhorpus is a boompus. Every rorpus is a brimpus. Every scrompus is a zhorpus. Rex is a jompus. Every yerpus is a yumpus. Every scrompus is a brimpus. Rex is a kerpus. Every jompus is a yerpus. Every kerpus is a hilpus. Every chorpus is a rorpus. Every scrompus is a rorpus. Every chorpus is a timpus. Is Rex a shumpus or boompus?"
    }
  }
};
