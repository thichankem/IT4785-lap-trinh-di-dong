package com.example.busschedule

import android.content.Context
import androidx.room.Room
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.example.busschedule.data.AppDatabase
import com.example.busschedule.data.BusScheduleDao
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith

// Kiểm thử đọc dữ liệu pre-packaged DB từ assets/database/bus_schedule.db
@RunWith(AndroidJUnit4::class)
class BusScheduleDaoTest {
    private lateinit var db: AppDatabase
    private lateinit var dao: BusScheduleDao

    @Before
    fun setup() {
        val context: Context = ApplicationProvider.getApplicationContext()
        db = Room.databaseBuilder(context, AppDatabase::class.java, "test_bus_db")
            .createFromAsset("database/bus_schedule.db")
            .allowMainThreadQueries()
            .build()
        dao = db.busScheduleDao()
    }

    @After
    fun tearDown() = db.close()

    @Test
    fun getAll_returnsSortedSchedules() = runBlocking {
        val list = dao.getAll().first()
        assertEquals(10, list.size)
        assertTrue(list.zipWithNext { a, b -> a.arrivalTimeInMillis <= b.arrivalTimeInMillis }.all { it })
    }

    @Test
    fun getByStopName_filtersCorrectStop() = runBlocking {
        val list = dao.getByStopName("Main Street").first()
        assertEquals(3, list.size)
        assertTrue(list.all { it.stopName == "Main Street" })
    }
}
