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
        "coconut_latent_steps": 6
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
        "coconut_latent_steps": 6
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
        "coconut_latent_steps": 6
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
        "coconut_latent_steps": 6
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
        "coconut_latent_steps": 6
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
        "coconut_latent_steps": 6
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
        "coconut_latent_steps": 6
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
        "coconut_latent_steps": 6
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
        "coconut_latent_steps": 6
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
        "coconut_latent_steps": 6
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
        "coconut_latent_steps": 6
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
        "coconut_latent_steps": 6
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
        "coconut_latent_steps": 6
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
        "coconut_latent_steps": 6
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
        "coconut_latent_steps": 6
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
        "coconut_latent_steps": 6
      }
    ]
  }
};
