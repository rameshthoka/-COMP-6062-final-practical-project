const app = Vue.createApp({
  data() 
  {
    return {
    // Random User state
      randomUser: {
        fullName: "",
        age: "",
        avatar: ""
      },
    // Weather Report State 
      weatherForm: {
        city: "London",
        province: "Ontario",
        country: "Canada"
      },

      weather: {
        temperature: "",
        time: "",
        wind: "",
        description: ""
      },
    // Dictionary State 
      dictionaryWord: "dog",

      dictionary: {
        word: "",
        phonetic: "",
        definition: ""
      },

      userError: "",
      weatherError: "",
      dictionaryError: "",

      loadingUser: false,
      loadingWeather: false,
      loadingDictionary: false
    };
  },

  created() {
    this.fetchRandomUserProfile();
    this.fetchWeather();
    this.fetchDefinition();
  }, 
  methods: {

    // RANDOM USER
    fetchRandomUserProfile() {
      this.loadingUser = true;
      this.userError = "";

      fetch("https://randomuser.me/api/")
        .then(response => response.json())
        .then(data => {
          console.log(data);
          
          let userData = data.results[0];
          this.randomUser.fullName = userData.name.first + " " + userData.name.last;
          this.randomUser.age = userData.dob.age;
          this.randomUser.email = userData.email;
          this.randomUser.avatar = userData.picture.medium;
        })
        .catch(() => {
          this.userError = "Error loading user";
        })
        .then(() => {
          this.loadingUser = false;
        });
    },

    // WEATHER
    fetchWeather() {
      this.loadingWeather = true;
      this.weatherError = "";

      let city = this.weatherForm.city;
      let province = this.weatherForm.province;
      let country = this.weatherForm.country;

      let geoUrl = `https://nominatim.openstreetmap.org/search?addressdetails=1&q=${city}+${province}+${country}&format=jsonv2&limit=1`;

      fetch(geoUrl)
        .then(response => response.json())
        .then(data => {
          console.log(data);

          let lat = data[0].lat;
          let lon = data[0].lon;

          let weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,weather_code,wind_speed_10m`;

          return fetch(weatherUrl);
        })
        .then(response => response.json())
        .then(data => {
          console.log(data);

          let temp = data.hourly.temperature_2m[0];
          let time = data.hourly.time[0];
          let wind = data.hourly.wind_speed_10m[0];
          let code = data.hourly.weather_code[0];

          this.weather.temperature = temp + " °C";
          this.weather.time = "GMT: " +time ; 
          this.weather.wind = wind + " km/h Speed";
          this.weather.description = this.getWeather(code);
        })
        .catch(() => {
          this.weatherError = "Error loading weather";
        })
        .then(() => {
          this.loadingWeather = false;
        });
    },

    // Weather Description Code
    getWeather(code) {
      if (code === 0) return "Clear Sky View";
      if (code === 1) return "Blue Sky";
      if (code === 2) return "Cloudy Wind";
      if (code === 3) return "Overcast Heat";
      if (code === 61) return "Rainy Sky";
      if (code === 71) return "Snow Strom";
      if (code === 51) return "Windy Blowing";
      return "Unknown";
    },

    // DICTIONARY
    fetchDefinition() {
      this.loadingDictionary = true;
      this.dictionaryError = "";

      if (this.dictionaryWord === "") {
        this.dictionaryError = "Enter a word";
        this.loadingDictionary = false;
        return;
      }

      let url = `https://api.dictionaryapi.dev/api/v2/entries/en/${this.dictionaryWord}`;

      fetch(url)
        .then(response => response.json())
        .then(data => {
          console.log(data);

          let wordData = data[0];

          this.dictionary.word = wordData.word;
          this.dictionary.phonetic =
            wordData.phonetic ||
            (wordData.phonetics[0] && wordData.phonetics[0].text);
          this.dictionary.definition =
            wordData.meanings[0].definitions[0].definition;
        })
        .catch(() => {
          this.dictionaryError = "Error loading word";
        })
        .then(() => {
          this.loadingDictionary = false;
        });
    }
  },

});

app.mount("#app");