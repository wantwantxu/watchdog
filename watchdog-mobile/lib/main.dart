// SPDX-License-Identifier: MIT
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import 'package:watchdog_mobile/screens/home_page.dart';
import 'package:watchdog_mobile/state/app_state.dart';
import 'package:watchdog_mobile/widgets/common.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  // The web shell has no native status bar to style.
  if (!kIsWeb) {
    SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(
      statusBarColor: Colors.white,
      statusBarIconBrightness: Brightness.dark,
    ));
  }
  runApp(
    ChangeNotifierProvider(
      create: (_) => AppModel(),
      child: const WatchdogApp(),
    ),
  );
}

class WatchdogApp extends StatelessWidget {
  const WatchdogApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'OpsWatch Mobile',
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(seedColor: AppColors.blue),
        fontFamily: 'Inter',
        scaffoldBackgroundColor: AppColors.surface,
        appBarTheme: const AppBarTheme(backgroundColor: Colors.white, foregroundColor: AppColors.slate, elevation: 0),
      ),
      home: const HomePage(),
    );
  }
}
