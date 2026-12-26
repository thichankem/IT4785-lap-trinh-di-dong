package com.example.kotlinfundamentals

enum class Daypart {
    MORNING,
    AFTERNOON,
    EVENING
}

data class Event(
    val title: String,
    val description: String? = null,
    val daypart: Daypart,
    val durationInMinutes: Int
)

val Event.durationOfEvent: String
    get() = if (durationInMinutes < 60) "short" else "long"

fun main() {
    val event1 = Event("Wake up", "Time to get up", Daypart.MORNING, 0)
    val event2 = Event("Eat breakfast", null, Daypart.MORNING, 15)
    val event3 = Event("Learn about Kotlin", null, Daypart.AFTERNOON, 30)
    val event4 = Event("Practice Compose", null, Daypart.AFTERNOON, 60)
    val event5 = Event("Watch latest DevBytes video", null, Daypart.AFTERNOON, 10)
    val event6 = Event("Check out latest Android Jetpack library", null, Daypart.EVENING, 45)

    val events = mutableListOf(event1, event2, event3, event4, event5, event6)

    val shortEvents = events.filter { it.durationInMinutes < 60 }
    println("You have ${shortEvents.size} short events.")

    val groupedEvents = events.groupBy { it.daypart }
    groupedEvents.forEach { (daypart, events) ->
        println("$daypart: ${events.size} events")
    }

    println("Last event of the day: ${events.last().title}")

    println("Duration of first event of the day: ${events[0].durationOfEvent}")
}
