"""Spanish course content in a compact form.

words   = (spanish, english, emoji)
phrases = (spanish, english, word_to_blank_in_spanish)

The exercise factory turns these into varied, validated exercises for every level,
so adding a skill only means adding vocab here.
"""

COURSE = {"language_code": "es", "from_language_code": "en", "title": "Spanish", "flag": "🇪🇸"}

UNITS = [
    {
        "title": "Unit 1: Basics", "description": "Greet people, talk about food and animals", "color": "#58CC02",
        "skills": [
            {"title": "Greetings", "icon": "hand",
             "words": [("hola", "hello", "👋"), ("adiós", "goodbye", "🙋"), ("gracias", "thank you", "🙏"),
                       ("por favor", "please", "🤝"), ("buenos días", "good morning", "🌅"), ("buenas noches", "good night", "🌙")],
             "phrases": [("Hola, ¿cómo estás?", "Hello, how are you?", "cómo"),
                         ("Muchas gracias", "Thank you very much", "gracias"),
                         ("Buenos días, mi amigo", "Good morning, my friend", "días"),
                         ("Adiós, buenas noches", "Goodbye, good night", "noches")]},
            {"title": "Food", "icon": "apple",
             "words": [("la manzana", "the apple", "🍎"), ("el agua", "the water", "💧"), ("el pan", "the bread", "🍞"),
                       ("la leche", "the milk", "🥛"), ("el queso", "the cheese", "🧀"), ("el arroz", "the rice", "🍚")],
             "phrases": [("Yo como pan", "I eat bread", "como"), ("Ella bebe agua", "She drinks water", "bebe"),
                         ("Quiero una manzana", "I want an apple", "manzana"), ("El niño bebe leche", "The boy drinks milk", "leche")]},
            {"title": "Animals", "icon": "paw",
             "words": [("el perro", "the dog", "🐶"), ("el gato", "the cat", "🐱"), ("el pájaro", "the bird", "🐦"),
                       ("el caballo", "the horse", "🐴"), ("el pez", "the fish", "🐟"), ("la vaca", "the cow", "🐮")],
             "phrases": [("El gato bebe leche", "The cat drinks milk", "gato"), ("Tengo un perro", "I have a dog", "perro"),
                         ("El pájaro es pequeño", "The bird is small", "pequeño"), ("El caballo come manzanas", "The horse eats apples", "come")]},
            {"title": "At the café", "icon": "apple",
             "words": [("el café", "the coffee", "☕"), ("el té", "the tea", "🍵"), ("el jugo", "the juice", "🧃"),
                       ("la limonada", "the lemonade", "🍋"), ("el helado", "the ice cream", "🍦"), ("el pastel", "the cake", "🍰")],
             "phrases": [("Quiero un café", "I want a coffee", "café"), ("Ella bebe té", "She drinks tea", "té"),
                         ("El niño quiere helado", "The boy wants ice cream", "helado"), ("Me gusta el jugo", "I like the juice", "jugo")]},
            {"title": "Introductions", "icon": "hand",
             "words": [("me llamo", "my name is", "🙋"), ("el nombre", "the name", "🏷️"), ("mucho gusto", "nice to meet you", "🤝"),
                       ("soy", "I am", "🙂"), ("el país", "the country", "🌍"), ("la edad", "the age", "🎂")],
             "phrases": [("Me llamo Ana", "My name is Ana", "llamo"), ("Mucho gusto, Pedro", "Nice to meet you, Pedro", "gusto"),
                         ("Soy de México", "I am from Mexico", "México"), ("¿Cuál es tu nombre?", "What is your name?", "nombre")]},
        ],
    },
    {
        "title": "Unit 2: People & things", "description": "Describe people, colors and numbers", "color": "#1CB0F6",
        "skills": [
            {"title": "People", "icon": "users",
             "words": [("el hombre", "the man", "👨"), ("la mujer", "the woman", "👩"), ("el niño", "the boy", "👦"),
                       ("la niña", "the girl", "👧"), ("el amigo", "the friend", "🧑‍🤝‍🧑"), ("la familia", "the family", "👪")],
             "phrases": [("Ella es mi amiga", "She is my friend", "amiga"), ("El hombre es alto", "The man is tall", "alto"),
                         ("La niña come arroz", "The girl eats rice", "niña"), ("Mi familia es grande", "My family is big", "familia")]},
            {"title": "Colors", "icon": "palette",
             "words": [("rojo", "red", "🔴"), ("azul", "blue", "🔵"), ("verde", "green", "🟢"),
                       ("amarillo", "yellow", "🟡"), ("negro", "black", "⚫"), ("blanco", "white", "⚪")],
             "phrases": [("La manzana es roja", "The apple is red", "roja"), ("El gato es negro", "The cat is black", "negro"),
                         ("El cielo es azul", "The sky is blue", "azul"), ("La leche es blanca", "The milk is white", "blanca")]},
            {"title": "Numbers", "icon": "hash",
             "words": [("uno", "one", "1️⃣"), ("dos", "two", "2️⃣"), ("tres", "three", "3️⃣"),
                       ("cuatro", "four", "4️⃣"), ("cinco", "five", "5️⃣"), ("seis", "six", "6️⃣")],
             "phrases": [("Tengo dos gatos", "I have two cats", "dos"), ("Ella tiene tres manzanas", "She has three apples", "tres"),
                         ("Hay cinco niños", "There are five children", "cinco"), ("Yo tengo seis amigos", "I have six friends", "seis")]},
            {"title": "Clothes", "icon": "palette",
             "words": [("la camisa", "the shirt", "👕"), ("los pantalones", "the pants", "👖"), ("el zapato", "the shoe", "👟"),
                       ("el sombrero", "the hat", "👒"), ("el vestido", "the dress", "👗"), ("la chaqueta", "the jacket", "🧥")],
             "phrases": [("Ella lleva un vestido", "She wears a dress", "vestido"), ("El hombre tiene una chaqueta", "The man has a jacket", "chaqueta"),
                         ("Mi camisa es azul", "My shirt is blue", "camisa"), ("Necesito zapatos nuevos", "I need new shoes", "nuevos")]},
            {"title": "Days", "icon": "hash",
             "words": [("el lunes", "Monday", "📅"), ("el martes", "Tuesday", "📅"), ("el miércoles", "Wednesday", "📅"),
                       ("el jueves", "Thursday", "📅"), ("el viernes", "Friday", "📅"), ("el sábado", "Saturday", "📅")],
             "phrases": [("Hoy es lunes", "Today is Monday", "lunes"), ("Mañana es martes", "Tomorrow is Tuesday", "martes"),
                         ("Voy a la escuela el jueves", "I go to school on Thursday", "jueves"), ("El sábado como pizza", "On Saturday I eat pizza", "sábado")]},
        ],
    },
    {
        "title": "Unit 3: Out and about", "description": "Places, travel and everyday actions", "color": "#CE82FF",
        "skills": [
            {"title": "Places", "icon": "home",
             "words": [("la casa", "the house", "🏠"), ("la escuela", "the school", "🏫"), ("la tienda", "the store", "🏪"),
                       ("el parque", "the park", "🌳"), ("la ciudad", "the city", "🏙️"), ("la playa", "the beach", "🏖️")],
             "phrases": [("Voy a la escuela", "I go to the school", "escuela"), ("La casa es grande", "The house is big", "grande"),
                         ("Ella está en el parque", "She is in the park", "parque"), ("Quiero ir a la playa", "I want to go to the beach", "playa")]},
            {"title": "Travel", "icon": "plane",
             "words": [("el tren", "the train", "🚆"), ("el autobús", "the bus", "🚌"), ("el avión", "the plane", "✈️"),
                       ("el coche", "the car", "🚗"), ("el billete", "the ticket", "🎫"), ("la maleta", "the suitcase", "🧳")],
             "phrases": [("Necesito un billete", "I need a ticket", "billete"), ("El tren es rápido", "The train is fast", "rápido"),
                         ("Voy en autobús", "I go by bus", "autobús"), ("Ella tiene una maleta", "She has a suitcase", "maleta")]},
            {"title": "Verbs", "icon": "book",
             "words": [("comer", "to eat", "🍽️"), ("beber", "to drink", "🥤"), ("hablar", "to speak", "🗣️"),
                       ("leer", "to read", "📖"), ("escribir", "to write", "✍️"), ("vivir", "to live", "🏡")],
             "phrases": [("Yo hablo español", "I speak Spanish", "hablo"), ("Ella lee un libro", "She reads a book", "lee"),
                         ("Nosotros vivimos aquí", "We live here", "vivimos"), ("Tú escribes bien", "You write well", "escribes")]},
            {"title": "Weather", "icon": "plane",
             "words": [("el sol", "the sun", "☀️"), ("la lluvia", "the rain", "🌧️"), ("el viento", "the wind", "💨"),
                       ("la nieve", "the snow", "❄️"), ("el frío", "the cold", "🥶"), ("el calor", "the heat", "🥵")],
             "phrases": [("Hoy hace calor", "It is hot today", "calor"), ("Hace frío en la ciudad", "It is cold in the city", "frío"),
                         ("Hay mucho sol", "There is a lot of sun", "sol"), ("La lluvia es fuerte", "The rain is strong", "lluvia")]},
            {"title": "Hobbies", "icon": "book",
             "words": [("el libro", "the book", "📚"), ("la música", "the music", "🎵"), ("el fútbol", "the soccer", "⚽"),
                       ("la película", "the movie", "🎬"), ("el baile", "the dance", "💃"), ("el juego", "the game", "🎮")],
             "phrases": [("Me gusta la música", "I like the music", "música"), ("Él juega al fútbol", "He plays soccer", "fútbol"),
                         ("Vemos una película", "We watch a movie", "película"), ("Quiero un juego nuevo", "I want a new game", "juego")]},
        ],
    },
]

LEAGUES = ["Bronze", "Silver", "Gold", "Sapphire", "Ruby", "Emerald", "Amethyst", "Pearl", "Obsidian", "Diamond"]

# (code, title, description, icon, metric, threshold, tier)
ACHIEVEMENTS = [
    ("streak_3", "Wildfire", "Reach a 3 day streak", "flame", "streak", 3, 1),
    ("streak_7", "Blaze", "Reach a 7 day streak", "flame", "streak", 7, 2),
    ("streak_30", "Inferno", "Reach a 30 day streak", "flame", "streak", 30, 3),
    ("xp_100", "Getting started", "Earn 100 XP", "bolt", "total_xp", 100, 1),
    ("xp_500", "Scholar", "Earn 500 XP", "bolt", "total_xp", 500, 2),
    ("xp_1000", "Sage", "Earn 1000 XP", "bolt", "total_xp", 1000, 3),
    ("lessons_1", "First steps", "Complete your first lesson", "book", "lessons", 1, 1),
    ("lessons_10", "Regular", "Complete 10 lessons", "book", "lessons", 10, 2),
    ("lessons_25", "Dedicated", "Complete 25 lessons", "book", "lessons", 25, 3),
    ("perfect_1", "Flawless", "Finish a lesson with no mistakes", "target", "perfect_lessons", 1, 1),
    ("perfect_5", "Sharpshooter", "Finish 5 lessons with no mistakes", "target", "perfect_lessons", 5, 2),
]

# Leaderboard rivals (display name, weekly xp)
RIVALS = [("María G.", 212), ("Kenji", 188), ("Sofia", 171), ("Liam", 160), ("Aiko", 142), ("Noah", 133),
          ("Lucía", 120), ("Ethan", 109), ("Emma", 97), ("Hugo", 88), ("Zoe", 70), ("Omar", 40), ("Nina", 25), ("Leo", 12)]
