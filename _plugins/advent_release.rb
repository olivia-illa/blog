require "date"
require "time"

module AdventDateFilters
  def advent_local_time(value)
    time = value.is_a?(String) ? Time.parse(value) : value.to_time
    time.getlocal("+08:00")
  end
end

Liquid::Template.register_filter(AdventDateFilters)

# Advent uses its window's evening release time instead of Jekyll's post-date check.
module AdventWindowPublisher
  def hidden_in_the_future?(document)
    return false if document.respond_to?(:collection) &&
      document.collection&.label == "2026_advent"

    super
  end
end

Jekyll::Publisher.prepend(AdventWindowPublisher)

Jekyll::Hooks.register :site, :post_read do |site|
  # Observe the site's build clock so previews and production share the date boundary.
  local_time = site.time.getlocal("+08:00")
  # Before 21:00, the most recently released window is yesterday's.
  released_through = (local_time - 21 * 60 * 60).to_date
  delayed_windows = site.config["advent_delayed_windows"] = {}
  calendar = site.collections["2026_advent"]
  next unless calendar

  today = local_time.to_date
  early_release = calendar.docs.any? do |entry|
    entry.data["advent_release_at_post_time"] &&
      entry.data["advent_date"].to_s == today.iso8601 && entry.date <= local_time
  end
  released_through = today if early_release
  site.config["advent_released_through"] = released_through.strftime("%Y%m%d").to_i

  calendar.docs.reject! do |entry|
    next false if entry.data["advent_calendar"]

    calendar_date = entry.data.fetch("advent_date").to_s
    if entry.data["advent_release_at_post_time"] && entry.date > local_time
      delayed_windows[calendar_date] = entry.date.getlocal("+08:00").strftime("%H:%M")
    end
    locked = Date.iso8601(calendar_date) > released_through || delayed_windows.key?(calendar_date)
    entry.data["advent_released"] = !locked
    Jekyll.env == "production" && locked
  end
end
