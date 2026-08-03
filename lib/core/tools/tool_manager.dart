import 'tool.dart';
import 'tool_type.dart';

import 'phone_tool.dart';
import 'email_tool.dart';
import 'browser_tool.dart';

class ToolManager {
  ToolManager() {
    register(const PhoneTool());
    register(const EmailTool());
    register(const BrowserTool());
  }

  final Map<ToolType, Tool> _tools = {};

  void register(Tool tool) {
    _tools[tool.type] = tool;
  }

  Tool? getTool(ToolType type) {
    return _tools[type];
  }

  Future<String> execute(ToolType type, Map<String, dynamic> params) async {
    final tool = _tools[type];

    if (tool == null) {
      return "Tool not found.";
    }

    if (!await tool.isAvailable()) {
      return "${tool.name} is unavailable.";
    }

    return tool.execute(params);
  }

  List<Tool> get registeredTools => _tools.values.toList();
}
