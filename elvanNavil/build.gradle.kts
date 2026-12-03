// Elvan Navil UI: the shell (large title that folds into the pill, floating navbar and pills, selection, frosted glass),
// its colours, sizes, font and icons. Shared by Udukkai and other apps; it knows nothing of any app.
plugins {
    alias(libs.plugins.kotlinMultiplatform)
    alias(libs.plugins.androidLibrary)
    alias(libs.plugins.composeMultiplatform)
    alias(libs.plugins.composeCompiler)
    `maven-publish`
}

// Other apps (the Gallery) take it from the local Maven repository: ./gradlew :elvanNavil:publishToMavenLocal
group = "com.elvan"
version = "0.2.0"

kotlin {
    androidTarget {
        publishLibraryVariants("release")
        compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) }
    }
    jvm("desktop") {
        compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) }
    }
    sourceSets {
        commonMain.dependencies {
            api(compose.runtime)
            api(compose.foundation)
            api(compose.material3)
            api(compose.ui)
            api(libs.haze)
            api("com.composables:icons-material-symbols-cmp:2.2.1")
            api("com.composables:icons-material-symbols-rounded-cmp:2.2.1")
            api("com.composables:icons-material-symbols-rounded-filled-cmp:2.2.1")
        }
        androidMain.dependencies {
            // The real Material 3 expressive loaders
            implementation("androidx.compose.material3:material3:1.5.0-alpha12")
            implementation(libs.androidx.activity.compose)
        }
        commonTest.dependencies { implementation(kotlin("test")) }
        val desktopMain by getting
    }
}

android {
    namespace = "com.elvan.navil"
    compileSdk = libs.versions.android.compileSdk.get().toInt()
    defaultConfig { minSdk = libs.versions.android.minSdk.get().toInt() }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

publishing {
    publications.withType<MavenPublication>().configureEach {
        pom {
            name.set("Elvan Navil UI")
            description.set("Reusable Compose Multiplatform design system for Elvan apps (Android and Desktop).")
            url.set("https://github.com/ElvanParthasarathy/ElvanNavilUI")
            licenses {
                license {
                    name.set("The Apache License, Version 2.0")
                    url.set("https://www.apache.org/licenses/LICENSE-2.0.txt")
                }
            }
            developers {
                developer {
                    id.set("ElvanParthasarathy")
                    name.set("Elvan Parthasarathy")
                    email.set("elvanpartha@gmail.com")
                    url.set("https://elvannavil.vercel.app")
                }
            }
            scm {
                connection.set("scm:git:https://github.com/ElvanParthasarathy/ElvanNavilUI.git")
                developerConnection.set("scm:git:ssh://git@github.com/ElvanParthasarathy/ElvanNavilUI.git")
                url.set("https://github.com/ElvanParthasarathy/ElvanNavilUI")
            }
        }
    }
}
