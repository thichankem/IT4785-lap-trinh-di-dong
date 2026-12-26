package com.example.flightsearch

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.Card
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.ViewModelProvider.AndroidViewModelFactory.Companion.APPLICATION_KEY
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import com.example.flightsearch.data.Airport
import com.example.flightsearch.data.Favorite
import com.example.flightsearch.data.FlightDao
import com.example.flightsearch.data.UserPreferencesRepository
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

@OptIn(ExperimentalCoroutinesApi::class)
class FlightSearchViewModel(
    private val dao: FlightDao,
    private val prefs: UserPreferencesRepository
) : ViewModel() {
    private val _query = MutableStateFlow("")
    var query by mutableStateOf("")
        private set

    var selectedDeparture by mutableStateOf<Airport?>(null)
        private set

    init {
        // Khôi phục từ khóa tìm kiếm đã lưu từ DataStore
        viewModelScope.launch {
            val saved = prefs.searchQuery.first()
            query = saved
            _query.value = saved
        }
    }

    val suggestions: StateFlow<List<Airport>> = _query
        .flatMapLatest { q -> if (q.isBlank()) flowOf(emptyList()) else dao.searchAirports(q.trim()) }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000L), emptyList())

    val airports: StateFlow<List<Airport>> = dao.getAllAirports()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000L), emptyList())

    val favorites: StateFlow<List<Favorite>> = dao.getAllFavorites()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000L), emptyList())

    fun getDestinations(departureCode: String): Flow<List<Airport>> =
        dao.getDestinations(departureCode)

    fun onQueryChange(newQuery: String) {
        query = newQuery
        _query.value = newQuery
        selectedDeparture = null
        viewModelScope.launch { prefs.saveSearchQuery(newQuery) }
    }

    fun selectAirport(airport: Airport) {
        onQueryChange(airport.iataCode)
        selectedDeparture = airport
    }

    fun toggleFavorite(departureCode: String, destinationCode: String, isFav: Boolean) {
        viewModelScope.launch {
            if (isFav) dao.deleteFavorite(departureCode, destinationCode)
            else dao.insertFavorite(Favorite(departureCode = departureCode, destinationCode = destinationCode))
        }
    }

    companion object {
        val Factory: ViewModelProvider.Factory = viewModelFactory {
            initializer {
                val app = (this[APPLICATION_KEY] as FlightSearchApplication)
                FlightSearchViewModel(app.database.flightDao(), app.userPreferencesRepository)
            }
        }
    }
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme {
                FlightSearchApp()
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FlightSearchApp(
    viewModel: FlightSearchViewModel = viewModel(factory = FlightSearchViewModel.Factory)
) {
    val suggestions by viewModel.suggestions.collectAsState()
    val favorites by viewModel.favorites.collectAsState()
    val airports by viewModel.airports.collectAsState()
    val airportMap = airports.associateBy { it.iataCode }
    val favSet = favorites.map { it.departureCode to it.destinationCode }.toSet()

    var restored by remember { mutableStateOf(false) }
    // Tự chọn sân bay khi khôi phục mã IATA đã lưu từ DataStore
    LaunchedEffect(suggestions) {
        if (!restored && viewModel.selectedDeparture == null && viewModel.query.length == 3) {
            suggestions.firstOrNull { it.iataCode.equals(viewModel.query, ignoreCase = true) }?.let {
                viewModel.selectAirport(it)
                restored = true
            }
        }
    }

    Scaffold(
        topBar = { TopAppBar(title = { Text("Flight Search") }) }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .padding(horizontal = 12.dp)
        ) {
            OutlinedTextField(
                value = viewModel.query,
                onValueChange = viewModel::onQueryChange,
                leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                placeholder = { Text("Nhập mã IATA hoặc tên sân bay...") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp)
            )

            val selected = viewModel.selectedDeparture
            when {
                viewModel.query.isBlank() -> {
                    Text("Tuyến bay yêu thích", fontWeight = FontWeight.Bold, modifier = Modifier.padding(vertical = 8.dp))
                    if (favorites.isEmpty()) {
                        Text("Chưa có tuyến yêu thích. Hãy tìm kiếm sân bay để thêm.", style = MaterialTheme.typography.bodySmall)
                    } else {
                        LazyColumn(contentPadding = PaddingValues(bottom = 12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            items(favorites, key = { it.id }) { fav ->
                                val dep = airportMap[fav.departureCode]
                                val dest = airportMap[fav.destinationCode]
                                RouteCard(
                                    depCode = fav.departureCode,
                                    depName = dep?.name.orEmpty(),
                                    destCode = fav.destinationCode,
                                    destName = dest?.name.orEmpty(),
                                    isFavorite = true,
                                    onToggleFavorite = { viewModel.toggleFavorite(fav.departureCode, fav.destinationCode, true) }
                                )
                            }
                        }
                    }
                }
                selected != null -> {
                    val destinations by viewModel.getDestinations(selected.iataCode).collectAsState(initial = emptyList())
                    Text("Chuyến bay từ ${selected.iataCode}", fontWeight = FontWeight.Bold, modifier = Modifier.padding(vertical = 8.dp))
                    LazyColumn(contentPadding = PaddingValues(bottom = 12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(destinations, key = { it.id }) { dest ->
                            val isFav = (selected.iataCode to dest.iataCode) in favSet
                            RouteCard(
                                depCode = selected.iataCode,
                                depName = selected.name,
                                destCode = dest.iataCode,
                                destName = dest.name,
                                isFavorite = isFav,
                                onToggleFavorite = { viewModel.toggleFavorite(selected.iataCode, dest.iataCode, isFav) }
                            )
                        }
                    }
                }
                else -> {
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        items(suggestions, key = { it.id }) { airport ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable { viewModel.selectAirport(airport) }
                                    .padding(vertical = 10.dp, horizontal = 4.dp),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Text(airport.iataCode, fontWeight = FontWeight.Bold)
                                Text(airport.name)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun RouteCard(
    depCode: String,
    depName: String,
    destCode: String,
    destName: String,
    isFavorite: Boolean,
    onToggleFavorite: () -> Unit
) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text("DEPART", style = MaterialTheme.typography.labelSmall)
                Text("$depCode  $depName", style = MaterialTheme.typography.bodyMedium)
                Text("ARRIVE", style = MaterialTheme.typography.labelSmall, modifier = Modifier.padding(top = 6.dp))
                Text("$destCode  $destName", style = MaterialTheme.typography.bodyMedium)
            }
            IconButton(onClick = onToggleFavorite) {
                Icon(
                    imageVector = Icons.Filled.Star,
                    contentDescription = "Yêu thích",
                    tint = if (isFavorite) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline
                )
            }
        }
    }
}
