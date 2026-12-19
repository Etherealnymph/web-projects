.class public abstract Lcom/etherealnymph/courseflow/Dates;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field public static final synthetic $r8$clinit:I

.field private static final DATE:Ljava/time/format/DateTimeFormatter;

.field private static final HM:Ljava/time/format/DateTimeFormatter;

.field private static final WEEK_FULL:[Ljava/lang/String;

.field private static final WEEK_SHORT:[Ljava/lang/String;


# direct methods
.method static constructor <clinit>()V
    .registers 9

    const-string v0, "HH:mm"

    .line 16
    invoke-static {v0}, Ljava/time/format/DateTimeFormatter;->ofPattern(Ljava/lang/String;)Ljava/time/format/DateTimeFormatter;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/Dates;->HM:Ljava/time/format/DateTimeFormatter;

    const-string v0, "yyyy-MM-dd"

    .line 17
    invoke-static {v0}, Ljava/time/format/DateTimeFormatter;->ofPattern(Ljava/lang/String;)Ljava/time/format/DateTimeFormatter;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/Dates;->DATE:Ljava/time/format/DateTimeFormatter;

    const-string v1, ""

    const-string v2, "\u4e00"

    const-string v3, "\u4e8c"

    const-string v4, "\u4e09"

    const-string v5, "\u56db"

    const-string v6, "\u4e94"

    const-string v7, "\u516d"

    const-string v8, "\u65e5"

    .line 18
    filled-new-array/range {v1 .. v8}, [Ljava/lang/String;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/Dates;->WEEK_SHORT:[Ljava/lang/String;

    const-string v1, ""

    const-string v2, "\u5468\u4e00"

    const-string v3, "\u5468\u4e8c"

    const-string v4, "\u5468\u4e09"

    const-string v5, "\u5468\u56db"

    const-string v6, "\u5468\u4e94"

    const-string v7, "\u5468\u516d"

    const-string v8, "\u5468\u65e5"

    .line 19
    filled-new-array/range {v1 .. v8}, [Ljava/lang/String;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/Dates;->WEEK_FULL:[Ljava/lang/String;

    return-void
.end method

.method public static at(Ljava/time/LocalDate;II)J
    .registers 3

    .line 125
    invoke-static {p1, p2}, Ljava/time/LocalTime;->of(II)Ljava/time/LocalTime;

    move-result-object p1

    invoke-static {p0, p1}, Ljava/time/LocalDateTime;->of(Ljava/time/LocalDate;Ljava/time/LocalTime;)Ljava/time/LocalDateTime;

    move-result-object p0

    invoke-static {}, Ljava/time/ZoneId;->systemDefault()Ljava/time/ZoneId;

    move-result-object p1

    invoke-virtual {p0, p1}, Ljava/time/LocalDateTime;->atZone(Ljava/time/ZoneId;)Ljava/time/ZonedDateTime;

    move-result-object p0

    invoke-interface {p0}, Ljava/time/chrono/ChronoZonedDateTime;->toInstant()Ljava/time/Instant;

    move-result-object p0

    invoke-virtual {p0}, Ljava/time/Instant;->toEpochMilli()J

    move-result-wide p0

    return-wide p0
.end method

.method public static date(Ljava/time/LocalDate;)Ljava/lang/String;
    .registers 2

    .line 91
    sget-object v0, Lcom/etherealnymph/courseflow/Dates;->DATE:Ljava/time/format/DateTimeFormatter;

    invoke-virtual {p0, v0}, Ljava/time/LocalDate;->format(Ljava/time/format/DateTimeFormatter;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method public static dateOf(J)Ljava/time/LocalDate;
    .registers 2

    .line 129
    invoke-static {p0, p1}, Ljava/time/Instant;->ofEpochMilli(J)Ljava/time/Instant;

    move-result-object p0

    invoke-static {}, Ljava/time/ZoneId;->systemDefault()Ljava/time/ZoneId;

    move-result-object p1

    invoke-virtual {p0, p1}, Ljava/time/Instant;->atZone(Ljava/time/ZoneId;)Ljava/time/ZonedDateTime;

    move-result-object p0

    invoke-virtual {p0}, Ljava/time/ZonedDateTime;->toLocalDate()Ljava/time/LocalDate;

    move-result-object p0

    return-object p0
.end method

.method public static dueLabel(J)Ljava/lang/String;
    .registers 3

    .line 137
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Dates;->dateOf(J)Ljava/time/LocalDate;

    move-result-object v0

    .line 138
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->relative(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v0

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Dates;->timeOf(J)Ljava/time/LocalTime;

    move-result-object p0

    invoke-static {p0}, Lcom/etherealnymph/courseflow/Dates;->time(Ljava/time/LocalTime;)Ljava/lang/String;

    move-result-object p0

    const-string p1, " "

    .line 0
    invoke-static {v0, p1, p0}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method public static minutes(Ljava/lang/String;)I
    .registers 4

    const/4 v0, -0x1

    if-nez p0, :cond_4

    return v0

    .line 64
    :cond_4
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    .line 65
    invoke-virtual {p0}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_f

    return v0

    .line 67
    :cond_f
    :try_start_f
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    const/4 v2, 0x5

    if-ne v1, v2, :cond_17

    goto :goto_26

    :cond_17
    const/16 v1, 0x3a

    .line 75
    invoke-virtual {p0, v1}, Ljava/lang/String;->indexOf(I)I

    move-result v1

    const/4 v2, 0x1

    if-ne v1, v2, :cond_26

    const-string v1, "0"

    .line 76
    invoke-virtual {v1, p0}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    .line 67
    :cond_26
    :goto_26
    sget-object v1, Lcom/etherealnymph/courseflow/Dates;->HM:Ljava/time/format/DateTimeFormatter;

    invoke-static {p0, v1}, Ljava/time/LocalTime;->parse(Ljava/lang/CharSequence;Ljava/time/format/DateTimeFormatter;)Ljava/time/LocalTime;

    move-result-object p0

    .line 68
    invoke-virtual {p0}, Ljava/time/LocalTime;->getHour()I

    move-result v1

    mul-int/lit8 v1, v1, 0x3c

    invoke-virtual {p0}, Ljava/time/LocalTime;->getMinute()I

    move-result p0
    :try_end_36
    .catch Ljava/time/format/DateTimeParseException; {:try_start_f .. :try_end_36} :catch_38

    add-int/2addr v1, p0

    return v1

    :catch_38
    return v0
.end method

.method public static mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;
    .registers 2

    .line 28
    sget-object v0, Ljava/time/DayOfWeek;->MONDAY:Ljava/time/DayOfWeek;

    invoke-virtual {p0, v0}, Ljava/time/LocalDate;->with(Ljava/time/temporal/TemporalAdjuster;)Ljava/time/LocalDate;

    move-result-object p0

    return-object p0
.end method

.method public static monthDay(Ljava/time/LocalDate;)Ljava/lang/String;
    .registers 3

    .line 95
    invoke-virtual {p0}, Ljava/time/LocalDate;->getMonthValue()I

    move-result v0

    invoke-virtual {p0}, Ljava/time/LocalDate;->getDayOfMonth()I

    move-result p0

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v0, "\u6708"

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p0, "\u65e5"

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method public static monthDayDot(Ljava/time/LocalDate;)Ljava/lang/String;
    .registers 3

    .line 99
    invoke-virtual {p0}, Ljava/time/LocalDate;->getMonthValue()I

    move-result v0

    invoke-virtual {p0}, Ljava/time/LocalDate;->getDayOfMonth()I

    move-result p0

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v0, "."

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method public static parseDate(Ljava/lang/String;)Ljava/time/LocalDate;
    .registers 3

    const/4 v0, 0x0

    if-nez p0, :cond_4

    return-object v0

    .line 84
    :cond_4
    :try_start_4
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    sget-object v1, Lcom/etherealnymph/courseflow/Dates;->DATE:Ljava/time/format/DateTimeFormatter;

    invoke-static {p0, v1}, Ljava/time/LocalDate;->parse(Ljava/lang/CharSequence;Ljava/time/format/DateTimeFormatter;)Ljava/time/LocalDate;

    move-result-object p0
    :try_end_e
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_e} :catch_f

    return-object p0

    :catch_f
    return-object v0
.end method

.method public static relative(Ljava/time/LocalDate;)Ljava/lang/String;
    .registers 5

    .line 115
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v0

    .line 116
    sget-object v1, Ljava/time/temporal/ChronoUnit;->DAYS:Ljava/time/temporal/ChronoUnit;

    invoke-virtual {v1, v0, p0}, Ljava/time/temporal/ChronoUnit;->between(Ljava/time/temporal/Temporal;Ljava/time/temporal/Temporal;)J

    move-result-wide v0

    const-wide/16 v2, 0x0

    cmp-long v2, v0, v2

    if-nez v2, :cond_13

    const-string p0, "\u4eca\u5929"

    return-object p0

    :cond_13
    const-wide/16 v2, 0x1

    cmp-long v2, v0, v2

    if-nez v2, :cond_1c

    const-string p0, "\u660e\u5929"

    return-object p0

    :cond_1c
    const-wide/16 v2, -0x1

    cmp-long v2, v0, v2

    if-nez v2, :cond_25

    const-string p0, "\u6628\u5929"

    return-object p0

    :cond_25
    const-wide/16 v2, 0x2

    cmp-long v0, v0, v2

    if-nez v0, :cond_2e

    const-string p0, "\u540e\u5929"

    return-object p0

    .line 121
    :cond_2e
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Dates;->monthDay(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method public static time(I)Ljava/lang/String;
    .registers 3

    const/16 v0, 0x59f

    .line 58
    invoke-static {v0, p0}, Ljava/lang/Math;->min(II)I

    move-result p0

    const/4 v0, 0x0

    invoke-static {v0, p0}, Ljava/lang/Math;->max(II)I

    move-result p0

    .line 59
    sget-object v0, Ljava/util/Locale;->CHINA:Ljava/util/Locale;

    div-int/lit8 v1, p0, 0x3c

    invoke-static {v1}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v1

    rem-int/lit8 p0, p0, 0x3c

    invoke-static {p0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    filled-new-array {v1, p0}, [Ljava/lang/Object;

    move-result-object p0

    const-string v1, "%02d:%02d"

    invoke-static {v0, v1, p0}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method public static time(Ljava/time/LocalTime;)Ljava/lang/String;
    .registers 2

    .line 54
    sget-object v0, Lcom/etherealnymph/courseflow/Dates;->HM:Ljava/time/format/DateTimeFormatter;

    invoke-virtual {p0, v0}, Ljava/time/LocalTime;->format(Ljava/time/format/DateTimeFormatter;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method public static timeOf(J)Ljava/time/LocalTime;
    .registers 2

    .line 133
    invoke-static {p0, p1}, Ljava/time/Instant;->ofEpochMilli(J)Ljava/time/Instant;

    move-result-object p0

    invoke-static {}, Ljava/time/ZoneId;->systemDefault()Ljava/time/ZoneId;

    move-result-object p1

    invoke-virtual {p0, p1}, Ljava/time/Instant;->atZone(Ljava/time/ZoneId;)Ljava/time/ZonedDateTime;

    move-result-object p0

    invoke-virtual {p0}, Ljava/time/ZonedDateTime;->toLocalTime()Ljava/time/LocalTime;

    move-result-object p0

    return-object p0
.end method

.method public static today()Ljava/time/LocalDate;
    .registers 1

    .line 24
    invoke-static {}, Ljava/time/ZoneId;->systemDefault()Ljava/time/ZoneId;

    move-result-object v0

    invoke-static {v0}, Ljava/time/LocalDate;->now(Ljava/time/ZoneId;)Ljava/time/LocalDate;

    move-result-object v0

    return-object v0
.end method

.method public static weekFull(I)Ljava/lang/String;
    .registers 2

    const/4 v0, 0x7

    .line 50
    invoke-static {v0, p0}, Ljava/lang/Math;->min(II)I

    move-result p0

    const/4 v0, 0x1

    invoke-static {v0, p0}, Ljava/lang/Math;->max(II)I

    move-result p0

    sget-object v0, Lcom/etherealnymph/courseflow/Dates;->WEEK_FULL:[Ljava/lang/String;

    aget-object p0, v0, p0

    return-object p0
.end method

.method public static weekOf(Ljava/time/LocalDate;Ljava/time/LocalDate;)I
    .registers 4

    .line 32
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object p0

    .line 33
    sget-object v0, Ljava/time/temporal/ChronoUnit;->DAYS:Ljava/time/temporal/ChronoUnit;

    invoke-virtual {v0, p0, p1}, Ljava/time/temporal/ChronoUnit;->between(Ljava/time/temporal/Temporal;Ljava/time/temporal/Temporal;)J

    move-result-wide p0

    const-wide/16 v0, 0x7

    .line 34
    invoke-static {p0, p1, v0, v1}, Ljava/lang/Math;->floorDiv(JJ)J

    move-result-wide p0

    long-to-int p0, p0

    add-int/lit8 p0, p0, 0x1

    return p0
.end method

.method public static weekRange(Ljava/time/LocalDate;)Ljava/lang/String;
    .registers 5

    const-wide/16 v0, 0x6

    .line 107
    invoke-virtual {p0, v0, v1}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v0

    .line 108
    invoke-virtual {p0}, Ljava/time/LocalDate;->getMonthValue()I

    move-result v1

    invoke-virtual {v0}, Ljava/time/LocalDate;->getMonthValue()I

    move-result v2

    const-string v3, " \u2013 "

    if-ne v1, v2, :cond_32

    .line 109
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Dates;->monthDay(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v0}, Ljava/time/LocalDate;->getDayOfMonth()I

    move-result v0

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p0, "\u65e5"

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0

    .line 111
    :cond_32
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Dates;->monthDay(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object p0

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->monthDay(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v0

    .line 0
    invoke-static {p0, v3, v0}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method public static weekShort(I)Ljava/lang/String;
    .registers 2

    const/4 v0, 0x7

    .line 46
    invoke-static {v0, p0}, Ljava/lang/Math;->min(II)I

    move-result p0

    const/4 v0, 0x1

    invoke-static {v0, p0}, Ljava/lang/Math;->max(II)I

    move-result p0

    sget-object v0, Lcom/etherealnymph/courseflow/Dates;->WEEK_SHORT:[Ljava/lang/String;

    aget-object p0, v0, p0

    return-object p0
.end method
