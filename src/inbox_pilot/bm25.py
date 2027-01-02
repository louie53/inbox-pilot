import jieba
import Stemmer
import bm25s


def tokenize(text):
    text = text.lower()
    words = jieba.lcut_for_search(text)
    words = [w for w in words if w[0].isalnum()]
    return Stemmer.Stemmer("english").stemWords(words)


def bm25_search(docs, query):
    corpus = []
    for doc in docs:
        text = tokenize(doc["text"])
        corpus.append(text)
    words = set(tokenize(query))
    if not words or not any(corpus): return []
    engine = bm25s.BM25()
    engine.index(corpus, show_progress=False)
    scores = engine.get_scores(list(words))
    pairs = zip(docs, scores)
    pairs_sorted = sorted(pairs, key=lambda pair: pair[1], reverse=True)
    return [doc["id"] for doc, score in pairs_sorted if score > 0]
