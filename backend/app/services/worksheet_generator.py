"""
Auto-generates bilingual (Hindi + tribal language) worksheets and
flashcard sets aligned to NIPUN Bharat FLN learning outcomes.

Kept deliberately template-driven rather than free-generation: for
primary-grade foundational literacy/numeracy content, correctness and
curriculum alignment matter far more than creative variation, and
templates are trivially reviewable by a curriculum officer before
deployment (important for a government programme like PALASH).
"""
from typing import Dict, List


# Grade-appropriate activity templates keyed by learning-outcome family.
# NIPUN Bharat codes are illustrative; swap in the real outcome bank.
WORKSHEET_TEMPLATES: Dict[str, List[str]] = {
    "counting": [
        "Count the objects and write the number: {objects}",
        "Circle the group with more {item}s",
        "Match the number to the correct count of {item}s",
    ],
    "letter_recognition": [
        "Trace the letter and say it aloud: {letter}",
        "Find and circle all the '{letter}' in the row",
        "Match the picture of {item} to its first sound",
    ],
    "word_reading": [
        "Read the word aloud and draw a picture: {word}",
        "Circle the word that matches the picture: {word}",
    ],
}


class WorksheetGenerator:
    def __init__(self, translation_engine):
        self.translation_engine = translation_engine

    def generate(self, topic: str, grade: int, target_language: str, learning_outcome: str) -> dict:
        template_family = self._infer_template_family(topic)
        templates = WORKSHEET_TEMPLATES.get(template_family, WORKSHEET_TEMPLATES["counting"])

        items = []
        for tpl in templates:
            hindi_prompt = tpl.format(objects="🍎🍎🍎", item=topic, letter=topic[:1], word=topic)
            translated_prompt = self.translation_engine.translate(
                text=hindi_prompt, target_lang=target_language, content_type="assessment_prompt"
            )
            items.append({
                "hindi_prompt": hindi_prompt,
                "translated_prompt": translated_prompt,
            })

        flashcards = self._generate_flashcards(topic, target_language)

        return {
            "topic": topic,
            "grade": grade,
            "target_language": target_language,
            "learning_outcome": learning_outcome,
            "worksheet_items": items,
            "flashcards": flashcards,
        }

    def _infer_template_family(self, topic: str) -> str:
        topic_lower = topic.lower()
        if any(k in topic_lower for k in ["count", "number", "गिनती", "संख्या"]):
            return "counting"
        if any(k in topic_lower for k in ["letter", "alphabet", "वर्ण"]):
            return "letter_recognition"
        return "word_reading"

    def _generate_flashcards(self, topic: str, target_language: str) -> List[dict]:
        base_words = ["किताब", "पानी", "स्कूल", "बच्चे"]
        cards = []
        for word in base_words:
            translated = self.translation_engine.translate(word, target_language)
            cards.append({
                "hindi": word,
                "translated": translated,
                "image_prompt": f"simple_icon_{word}",  # icon asset key for the frontend
            })
        return cards
