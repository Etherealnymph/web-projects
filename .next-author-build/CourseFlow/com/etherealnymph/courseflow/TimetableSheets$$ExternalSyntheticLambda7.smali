.class public final synthetic Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda7;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Lcom/etherealnymph/courseflow/TimetableSheets$SessionCallback;


# instance fields
.field public final synthetic f$0:Lcom/etherealnymph/courseflow/Store$Course;

.field public final synthetic f$1:I

.field public final synthetic f$2:Lcom/etherealnymph/courseflow/Store$Vault;

.field public final synthetic f$3:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$4:Lcom/etherealnymph/courseflow/Palette;

.field public final synthetic f$5:Landroid/widget/LinearLayout;


# direct methods
.method public synthetic constructor <init>(ILandroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Vault;)V
    .registers 7

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p5, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda7;->f$0:Lcom/etherealnymph/courseflow/Store$Course;

    iput p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda7;->f$1:I

    iput-object p6, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda7;->f$2:Lcom/etherealnymph/courseflow/Store$Vault;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda7;->f$3:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda7;->f$4:Lcom/etherealnymph/courseflow/Palette;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda7;->f$5:Landroid/widget/LinearLayout;

    return-void
.end method


# virtual methods
.method public final onSession(Lcom/etherealnymph/courseflow/Store$Session;)V
    .registers 9

    iget-object v4, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda7;->f$0:Lcom/etherealnymph/courseflow/Store$Course;

    iget v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda7;->f$1:I

    iget-object v6, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda7;->f$2:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda7;->f$3:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v3, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda7;->f$4:Lcom/etherealnymph/courseflow/Palette;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda7;->f$5:Landroid/widget/LinearLayout;

    move-object v5, p1

    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Pickers;->$r8$lambda$NWzIO5_q_DRy0Fwb8jbTSZro9s4(ILandroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;Lcom/etherealnymph/courseflow/Store$Vault;)V

    return-void
.end method
