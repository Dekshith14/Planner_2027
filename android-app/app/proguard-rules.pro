-keepattributes JavascriptInterface,Annotation
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.ambitiousplanner.app.MainActivity$AndroidBridge { *; }
