package com.example.sports.data

import com.example.sports.R
import com.example.sports.model.Sport

object LocalSportsDataProvider {
    val defaultSport = getSportsData()[0]

    fun getSportsData(): List<Sport> {
        return listOf(
            Sport(
                id = 1,
                title = "Baseball",
                subtitle = "A bat-and-ball game played between two opposing teams of nine players.",
                playerCount = 9,
                olympic = true,
                imageResourceId = R.drawable.ic_baseball,
                newsDetails = "Spring training kicks off with exciting pitching matchups and new defensive rules across the league."
            ),
            Sport(
                id = 2,
                title = "Badminton",
                subtitle = "A racquet sport played using racquets to hit a shuttlecock across a net.",
                playerCount = 2,
                olympic = true,
                imageResourceId = R.drawable.ic_badminton,
                newsDetails = "Top-seeded singles players advance to the quarterfinals after thrilling three-set rallies."
            ),
            Sport(
                id = 3,
                title = "Basketball",
                subtitle = "A team sport in which two teams of five players oppose one another on a rectangular court.",
                playerCount = 5,
                olympic = true,
                imageResourceId = R.drawable.ic_basketball,
                newsDetails = "Playoff race heats up as three-point shooting efficiency reaches an all-time high."
            ),
            Sport(
                id = 4,
                title = "Bowling",
                subtitle = "A target sport in which a player rolls a ball toward pins.",
                playerCount = 1,
                olympic = false,
                imageResourceId = R.drawable.ic_bowling,
                newsDetails = "Championship finals feature back-to-back 300 perfect games in dramatic fashion."
            ),
            Sport(
                id = 5,
                title = "Cycling",
                subtitle = "Also called bicycling or biking, the use of bicycles for transport, recreation, or sport.",
                playerCount = 1,
                olympic = true,
                imageResourceId = R.drawable.ic_cycling,
                newsDetails = "Mountain stage tests endurance as peloton climbs steep alpine passes."
            ),
            Sport(
                id = 6,
                title = "Golf",
                subtitle = "A club-and-ball sport in which players use various clubs to hit balls into a series of holes.",
                playerCount = 1,
                olympic = true,
                imageResourceId = R.drawable.ic_golf,
                newsDetails = "Final round birdie streak secures a two-stroke victory at the open championship."
            ),
            Sport(
                id = 7,
                title = "Running",
                subtitle = "A method of terrestrial locomotion allowing humans and other animals to move rapidly on foot.",
                playerCount = 1,
                olympic = true,
                imageResourceId = R.drawable.ic_running,
                newsDetails = "World marathon record challenged under ideal cool morning conditions."
            ),
            Sport(
                id = 8,
                title = "Soccer",
                subtitle = "A team sport played with a spherical ball between two teams of 11 players.",
                playerCount = 11,
                olympic = true,
                imageResourceId = R.drawable.ic_soccer,
                newsDetails = "Late stoppage-time header seals dramatic comeback victory in the cup semifinal."
            ),
            Sport(
                id = 9,
                title = "Swimming",
                subtitle = "An individual or team racing sport that requires the use of one's entire body to move through water.",
                playerCount = 1,
                olympic = true,
                imageResourceId = R.drawable.ic_swimming,
                newsDetails = "Freestyle relay team breaks national mark by half a second."
            ),
            Sport(
                id = 10,
                title = "Tennis",
                subtitle = "A racket sport that is played either individually against a single opponent or between two teams.",
                playerCount = 2,
                olympic = true,
                imageResourceId = R.drawable.ic_tennis,
                newsDetails = "Five-set marathon on center court showcases incredible baseline stamina."
            )
        )
    }
}
