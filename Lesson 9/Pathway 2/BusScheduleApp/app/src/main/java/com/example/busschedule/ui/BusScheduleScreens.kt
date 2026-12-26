package com.example.busschedule.ui

import android.net.Uri
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.example.busschedule.data.BusSchedule
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private const val FULL_SCHEDULE = "full_schedule"
private const val ROUTE_SCHEDULE = "route_schedule"
private const val BUS_STOP_ARG = "busStop"

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BusScheduleApp(
    viewModel: BusScheduleViewModel = viewModel(factory = BusScheduleViewModel.Factory)
) {
    val navController = rememberNavController()
    val fullSchedule by viewModel.getFullSchedule().collectAsState(initial = emptyList())
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentStop = backStackEntry?.arguments?.getString(BUS_STOP_ARG)
    val canNavigateBack = navController.previousBackStackEntry != null

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(currentStop ?: "Bus Schedule") },
                navigationIcon = {
                    if (canNavigateBack) {
                        IconButton(onClick = { navController.navigateUp() }) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Quay lại")
                        }
                    }
                }
            )
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = FULL_SCHEDULE,
            modifier = Modifier.padding(innerPadding)
        ) {
            composable(FULL_SCHEDULE) {
                ScheduleList(
                    schedules = fullSchedule,
                    stopName = null,
                    onScheduleClick = { stopName ->
                        navController.navigate("$ROUTE_SCHEDULE/${Uri.encode(stopName)}")
                    }
                )
            }
            composable(
                route = "$ROUTE_SCHEDULE/{$BUS_STOP_ARG}",
                arguments = listOf(navArgument(BUS_STOP_ARG) { type = NavType.StringType })
            ) { entry ->
                val stopName = entry.arguments?.getString(BUS_STOP_ARG).orEmpty()
                val routeSchedule by viewModel.getScheduleFor(stopName).collectAsState(initial = emptyList())
                ScheduleList(schedules = routeSchedule, stopName = stopName, onScheduleClick = null)
            }
        }
    }
}

// Danh sách lịch trình xe buýt (dùng chung cho màn hình tổng và màn hình từng bến)
@Composable
private fun ScheduleList(
    schedules: List<BusSchedule>,
    stopName: String?,
    onScheduleClick: ((String) -> Unit)?
) {
    val timeFormatter = remember { SimpleDateFormat("h:mm a", Locale.getDefault()) }
    Column {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(if (stopName == null) "Tên bến" else stopName, style = MaterialTheme.typography.labelLarge)
            Text("Giờ đến", style = MaterialTheme.typography.labelLarge)
        }
        HorizontalDivider()
        LazyColumn(contentPadding = PaddingValues(vertical = 8.dp)) {
            items(schedules, key = { it.id }) { schedule ->
                val formattedTime = timeFormatter.format(Date(schedule.arrivalTimeInMillis.toLong() * 1000))
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable(enabled = onScheduleClick != null) {
                            onScheduleClick?.invoke(schedule.stopName)
                        }
                        .padding(horizontal = 16.dp, vertical = 16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(if (stopName == null) schedule.stopName else "--")
                    Text(formattedTime, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}
