import 'package:flutter/foundation.dart';

class DashboardController extends ChangeNotifier {
  bool _loading = false;

  bool get loading => _loading;

  Future<void> initialize() async {
    _loading = true;
    notifyListeners();

    await Future.delayed(const Duration(milliseconds: 500));

    _loading = false;
    notifyListeners();
  }
}
