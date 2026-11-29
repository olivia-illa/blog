require "date"

Jekyll::Hooks.register :site, :post_read do |site|
  # Observe the site's build clock so previews and production share the date boundary.
  today = site.time.getlocal("+08:00").to_date
  site.config["advent_today"] = today.strftime("%Y%m%d").to_i
  calendar = site.collections["2026_advent"]
  next unless calendar

  calendar.docs.reject! do |entry|
    next false if entry.data["advent_calendar"]

    date = Date.iso8601(entry.data.fetch("advent_date").to_s)
    Jekyll.env == "production" && date > today
  end
end
