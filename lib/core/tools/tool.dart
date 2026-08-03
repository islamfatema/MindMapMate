import 'tool_type.dart';

abstract class Tool {
  const Tool();

  /// Tool Type
  ToolType get type;

  /// Display Name
  String get name;

  /// Is tool available on current platform?
  Future<bool> isAvailable();

  /// Execute tool
  Future<String> execute(Map<String, dynamic> params);
}
